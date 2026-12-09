import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import Home from "@/app/page";

afterEach(() => vi.unstubAllGlobals());

const okResult = {
  kind: "ok",
  doc: {
    url: "https://example.com/post",
    site: "example.com",
    title: "Hello Post",
    author: "",
    published: "",
    wordCount: 0,
    content: "## Section\n\n- one\n- two",
  },
};

function stubExtract(result: unknown) {
  const fetchMock = vi.fn(async () => Response.json(result));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

test("빈 입력으로 변환하기를 누르면 요청을 보내지 않는다 (AC 5)", () => {
  const fetchMock = stubExtract(okResult);
  render(<Home />);
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
  expect(fetchMock).not.toHaveBeenCalled();
});

test("지우기 버튼은 입력이 있을 때만 보이고 모든 상태를 되돌린다 (AC 4)", async () => {
  stubExtract(okResult);
  render(<Home />);
  expect(screen.queryByRole("button", { name: "지우기" })).toBeNull();

  const input = screen.getByLabelText("페이지 URL");
  fireEvent.change(input, { target: { value: "https://example.com/post" } });
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
  await screen.findByRole("heading", { name: "Hello Post" });

  fireEvent.click(screen.getByRole("button", { name: "직접 입력" }));
  fireEvent.change(screen.getByLabelText("직접 입력한 프롬프트"), {
    target: { value: "표로 정리해줘" },
  });

  fireEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(input).toHaveValue("");
  expect(screen.queryByRole("heading", { name: "Hello Post" })).toBeNull();
  expect(screen.getByText(/주소를 붙여넣어 보세요/)).toBeInTheDocument();

  fireEvent.change(input, { target: { value: "https://example.com/post" } });
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
  await screen.findByRole("heading", { name: "Hello Post" });
  expect(screen.getByRole("button", { name: "없음" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.queryByLabelText("직접 입력한 프롬프트")).toBeNull();
});

test("결과 헤더는 값이 없는 메타 항목을 숨기고 본문을 렌더링한다 (AC 2, 3)", async () => {
  stubExtract(okResult);
  render(<Home />);
  fireEvent.change(screen.getByLabelText("페이지 URL"), {
    target: { value: "https://example.com/post" },
  });
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
  await screen.findByRole("heading", { name: "Hello Post" });
  expect(screen.queryByText(/단어/)).toBeNull();
  expect(screen.getByRole("heading", { name: "Section" })).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});

test("프롬프트 선택에 따라 미리보기 문구가 바뀐다 (AC 8, 9, 10)", async () => {
  stubExtract(okResult);
  render(<Home />);
  fireEvent.change(screen.getByLabelText("페이지 URL"), {
    target: { value: "https://example.com/post" },
  });
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
  await screen.findByText("프롬프트 없이 본문만 보냅니다.");

  fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));
  await waitFor(() =>
    expect(screen.getByText("다음에 본문을 이어 붙여 보냅니다.", { exact: false })).toBeInTheDocument(),
  );
  expect(screen.getByRole("button", { name: "없음" })).toHaveAttribute("aria-pressed", "false");

  fireEvent.click(screen.getByRole("button", { name: "직접 입력" }));
  expect(screen.getByLabelText("직접 입력한 프롬프트")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "쉽게 설명해줘" }));
  expect(screen.queryByLabelText("직접 입력한 프롬프트")).toBeNull();
});

test("가져오기 실패와 본문 없음 안내를 보여 준다 (AC 6, 7)", async () => {
  stubExtract({ kind: "fetch-failed", status: "404 Not Found" });
  render(<Home />);
  const input = screen.getByLabelText("페이지 URL");
  fireEvent.change(input, { target: { value: "https://example.com/x" } });
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
  expect(await screen.findByText("페이지를 가져오지 못했습니다")).toBeInTheDocument();
  expect(screen.getByText(/응답: 404 Not Found/)).toBeInTheDocument();

  stubExtract({ kind: "empty" });
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
  expect(await screen.findByText("이 페이지에서 본문을 찾지 못했습니다")).toBeInTheDocument();
});
