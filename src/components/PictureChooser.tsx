import { useEffect, useState } from "react";
import { DRAWINGS } from "../illustrations/drawings";
import { openImage } from "../photoFile";
import { Icon } from "./Icon";
import { PhotoFramer } from "./PhotoFramer";
import { Picture } from "./Picture";
import "./PictureChooser.css";

/** Either a new photo or the key of an illustration. */
export type PictureChoice = { photo: Blob } | { illustration: string };

interface PictureChooserProps {
  choice?: PictureChoice;
  current?: React.ReactNode; // The picture to show before a choice
  onChoose: (choice: PictureChoice) => void;
}

export const PictureChooser = ({ choice, current, onChoose }: PictureChooserProps) => {
  const [image, setImage] = useState<HTMLImageElement>(); // The photo that is being framed
  const [error, setError] = useState<string | null>(null);

  const chosenKey = choice && 'illustration' in choice ? choice.illustration : null;
  const chosenPhoto = choice && 'photo' in choice ? choice.photo : null;

  const openFile = async ({ target }: React.ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0];
    target.value = ''; // Otherwise choosing the same file again does nothing
    if (!file) return;
    setError(null);
    try {
      setImage(await openImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't open the photo");
    }
  }

  // Frees the memory of the original photo, also when leaving the page
  useEffect(() => () => {
    if (image) URL.revokeObjectURL(image.src);
  }, [image]);

  if (image) return (
    <PhotoFramer
      image={image}
      onDone={(photo) => {
        onChoose({ photo });
        setImage(undefined);
      }}
      onCancel={() => setImage(undefined)}
    />
  );

  return (
    <div>
      <div className="picture-preview">
        {choice || !current ? <Picture illustration={chosenKey} photo={chosenPhoto} /> : current}
        <span className="board" />
      </div>

      <div className="picture-files">
        <label className="button button-primary">
          <Icon name="camera" />Take a photo
          <input type="file" accept="image/*" capture="environment" onChange={openFile} />
        </label>
        <label className="button">
          <Icon name="image" />Choose a photo
          <input type="file" accept="image/*" onChange={openFile} />
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      <fieldset className="illustrations" aria-label="Illustrations">
        {Object.entries(DRAWINGS).map(([key, { name }]) =>
          <button key={key} type="button" aria-pressed={key === chosenKey} onClick={() => onChoose({ illustration: key })}>
            <Picture illustration={key} />
            {name}
          </button>)}
      </fieldset>
    </div>
  );
}
