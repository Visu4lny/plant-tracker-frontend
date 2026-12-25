import { Link } from "react-router-dom";
import { Shelf } from "../components/Shelf";
import { usePlants } from "../hooks/usePlants";
import { useSettled } from "../hooks/useSettled";
import "./ShelfPage.css";

const headline = (plantCount: number, thirstyCount: number) => {
  if (plantCount === 0) return 'No plants yet';
  if (thirstyCount === 0) return 'All plants are fine';
  return thirstyCount === 1 ? '1 plant needs water' : `${thirstyCount} plants need water`;
}

export const ShelfPage = () => {
  const { plants, care } = usePlants();
  const { thirsty, others } = care.shelves;

  // After the plants have moved, a tap could water another one than the user meant
  const isSettled = useSettled([...thirsty, { id: '|' }, ...others].map(plant => plant.id).join());

  return (
    <main className="shelf-page">
      <h1>{headline(plants.length, plants.filter(plant => care.thirst(plant) !== 'none').length)}</h1>
      {plants.length === 0 && <Link className="button button-primary" to="/plants/new">Add your first plant</Link>}
      <Shelf label="Needs water" kind="thirsty" plants={thirsty} canWater={isSettled} />
      <Shelf label="Fine for now" kind="others" plants={others} canWater={isSettled} />
    </main>
  );
}
