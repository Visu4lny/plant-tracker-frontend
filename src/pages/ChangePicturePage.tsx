import { useState } from "react";
import { plantsApi } from "../api";
import { Icon } from "../components/Icon";
import { PictureChooser, type PictureChoice } from "../components/PictureChooser";
import { PlantPicture } from "../components/PlantPicture";
import { useLeavePage } from "../hooks/useLeavePage";
import { usePlants } from "../hooks/usePlants";
import type { Plant } from "../types";

export const ChangePicturePage = ({ plant }: { plant: Plant }) => {

  const { goBack } = useLeavePage();
  const plantPath = `/plants/${plant.id}`;
  const { reload, care } = usePlants();

  const [picture, setPicture] = useState<PictureChoice>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const losesPhoto = plant.photoId !== null && picture !== undefined && 'illustration' in picture;

  const save = async () => {
    if (!picture) return;
    setLoading(true);
    setError(null);
    try {
      await ('photo' in picture
        ? plantsApi.setPhoto(plant.id, picture.photo)
        : plantsApi.setIllustration(plant.id, picture.illustration));
      care.setFailure(plant.id, '');
      await reload();
      goBack(plantPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saving the picture failed');
      setLoading(false);
    }
  }

  return (
    <main className="page page-with-save">
      <button className="button-back" onClick={() => goBack(plantPath)}><Icon name="back" />Back</button>
      <h1>Picture of {plant.name}</h1>
      <PictureChooser choice={picture} current={<PlantPicture plant={plant} />} onChoose={setPicture} />

      {losesPhoto && <p role="status">Saving this illustration deletes the photo of the plant.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button-primary" onClick={save} disabled={loading || !picture}>
        {loading ? 'Saving...' : 'Save'}
      </button>
    </main>
  );
}
