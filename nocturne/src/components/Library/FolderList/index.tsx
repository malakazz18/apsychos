import type { HobbyFolder } from "../../../data/types";
import FolderCard from "../FolderCard";

interface FolderListProps {
  folders: HobbyFolder[];
  onSelect: (id: string) => void;
}

const FolderList = ({ folders, onSelect }: FolderListProps) => {
  return (
    <div>
      {folders.map((folder) => (
        <FolderCard
          key={folder.id}
          folder={folder}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
};

export default FolderList;