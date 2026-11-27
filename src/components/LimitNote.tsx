const countFormat = new Intl.NumberFormat();

/** Says plainly that a list stopped at the server limit, instead of truncating silently. */
export function LimitNote({ shown, noun }: { shown: number; noun: string }) {
  return (
    <p className="text-sm text-muted-foreground">
      Showing the first {countFormat.format(shown)} {noun}. More may be linked to this asset in CDF.
    </p>
  );
}
