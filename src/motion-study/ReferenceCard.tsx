/** The two editable compositions in Figma node 6147:1119. */
export function ReferenceCard({ kind }: { kind: "lunch" | "city" }) {
  if (kind === "city") {
    return (
      <div
        className="reference-composition reference-city"
        data-figma-node="6147:1121"
      >
        <div className="city-background">
          <img
            src="/figma/san-francisco-background.png"
            alt="San Francisco"
            draggable={false}
          />
        </div>
        <h2>San francisco</h2>
        <div className="city-foreground">
          <img
            src="/figma/san-francisco-foreground.png"
            alt=""
            draggable={false}
          />
        </div>
        <div className="city-explore">
          <img src="/figma/explore.svg" alt="" />
          Explore nearby
        </div>
        <div className="city-edge-light" />
      </div>
    );
  }
  return (
    <div
      className="reference-composition reference-lunch"
      data-figma-node="6147:1131"
    >
      <img
        className="lunch-lighting"
        src="/figma/ambient-lighting.png"
        alt=""
        draggable={false}
      />
      <img
        className="lunch-photo"
        src="/figma/lunch-destination.png"
        alt="The illuminated destination for lunch with Jules"
        draggable={false}
      />
      <div className="lunch-edge-shade" />
      <div className="lunch-copy">
        <h2>Lunch with Jules</h2>
        <p>
          Traffic on Market St.
          <br />
          Your 9:00 is tight.
        </p>
      </div>
    </div>
  );
}
