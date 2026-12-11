import { CharacterPortrait, characterAssetPath } from "../model/models";

export function PageHeader({ portrait, title }: { portrait: CharacterPortrait; title: string }) {
  return (
    <div className="page-header">
      <img src={characterAssetPath(portrait)} alt="" />
      <h1>{title}</h1>
    </div>
  );
}
