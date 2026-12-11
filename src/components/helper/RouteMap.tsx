import { SchematicMap, type SchematicMapProps } from "@/components/rescue/SchematicMap";

/**
 * Helper-side route view. Thin wrapper around the shared schematic map so both
 * sides of the marketplace render the same isolated map component.
 */
export function RouteMap(props: SchematicMapProps) {
  return <SchematicMap {...props} helperLabel={props.helperLabel ?? "You"} />;
}
