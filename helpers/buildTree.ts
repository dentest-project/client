import type { FolderTreeOutput } from '~/api/ketal';
import type { TreeElement } from '~/types/component-types';

const buildTree = (folder: FolderTreeOutput, disabled: boolean, disabledId?: string): TreeElement => {
  return {
    id: folder.id,
    label: folder.name,
    children: folder.subFolders.map(child => buildTree(child, disabled || folder.id === disabledId, disabledId)),
    disabled: disabled || folder.id === disabledId
  };
}

export default buildTree;
