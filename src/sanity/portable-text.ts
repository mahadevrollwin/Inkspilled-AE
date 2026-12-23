export type PortableTextSpan = {
  _type: string;
  text?: string;
  marks?: string[];
};

export type PortableTextBlock = {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  children?: PortableTextSpan[];
  markDefs?: { _type: string; _key?: string; href?: string }[];
  asset?: { _ref?: string };
  alt?: string;
  caption?: string;
};
