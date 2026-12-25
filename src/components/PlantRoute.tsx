import { Link, useParams } from "react-router-dom";
import { usePlants } from "../hooks/usePlants";
import type { Plant } from "../types";

/** Shows a page for the plant in the address. The key starts the page over for another plant. */
export const PlantRoute = ({ page: Page }: { page: React.ComponentType<{ plant: Plant }> }) => {
  const { plantId } = useParams();
  const { plants } = usePlants();
  const plant = plants.find(p => p.id === plantId);

  if (plant) return <Page key={plant.id} plant={plant} />;

  return (
    <main className="page">
      <h1>This plant isn't here</h1>
      <p>It may have been deleted, or you may no longer be in its household.</p>
      <Link className="button" to="/dashboard">Back to the shelf</Link>
    </main>
  );
}
