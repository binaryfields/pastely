import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CodeView } from "./code-view";

describe("CodeView", () => {
  it("drops one trailing newline and numbers lines outside the selectable text", () => {
    const { container } = render(<CodeView code={"a\nb\n"} grammar={null} />);
    expect(container.querySelectorAll("code")).toHaveLength(2);
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent("1");
  });

  it("sets a line anchor and highlights the line (R-9)", async () => {
    window.history.replaceState(null, "", "/s/x");
    const user = userEvent.setup();
    const { container } = render(<CodeView code={"one\ntwo\nthree"} grammar={null} anchors />);
    const link = container.querySelector('a[href="#L2"]');
    expect(link).not.toBeNull();
    await user.click(link as Element);
    expect(window.location.hash).toBe("#L2");
    expect(container.querySelector("#L2")).toHaveClass("bg-row-open");
  });

  it("highlights the line from the URL on load", () => {
    window.history.replaceState(null, "", "/s/x#L3");
    const { container } = render(<CodeView code={"one\ntwo\nthree"} grammar={null} anchors />);
    expect(container.querySelector("#L3")).toHaveClass("bg-row-open");
    expect(screen.getByText("three")).toBeInTheDocument();
  });
});
