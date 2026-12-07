import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import ImageViewer from "../../../src/@walle/components/features/ImageViewer.astro";

const render = async (props: Record<string, unknown>) =>
  (await AstroContainer.create()).renderToString(ImageViewer, { props });

describe("ImageViewer", () => {
  it("renders a labelled dialog for its group with English defaults", async () => {
    const html = await render({ group: "art" });
    expect(html).toMatch(/<dialog[^>]*aria-label="Image viewer"/);
    expect(html).toContain('data-group="art"');
    expect(html).toContain('data-position-label="{i} of {n}"');
    for (const text of ["Previous", "Next", "Close", "Zoom in", "Zoom out"])
      expect(html).toContain(`aria-label="${text}"`);
  });

  it("uses the labels passed as props", async () => {
    const html = await render({
      group: "art",
      label: "Fotografie",
      previousLabel: "Precedente",
      positionLabel: "{i} / {n}",
    });
    expect(html).toContain('aria-label="Fotografie"');
    expect(html).toContain("Precedente");
    expect(html).toContain('data-position-label="{i} / {n}"');
  });

  it("passes through arbitrary attributes", async () => {
    const html = await render({ group: "art", "data-testid": "viewer" });
    expect(html).toContain('data-testid="viewer"');
  });
});
