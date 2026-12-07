import type { ComponentProps } from "astro/types";

import ImageViewerDemo from "./ImageViewerDemo.astro";
import StoryWrapper from "../StoryWrapper.astro";

type ImageViewerDemoProps = ComponentProps<typeof ImageViewerDemo>;

export default {
  component: ImageViewerDemo,
  decorators: [{ component: StoryWrapper }],
};

export const Group = {
  args: { count: 3 } satisfies ImageViewerDemoProps,
};

export const SingleImage = {
  args: { count: 1 } satisfies ImageViewerDemoProps,
};
