import React, { useId } from 'react';
import { libraryFileIcon } from '../../icons.js';

// The bundler reads these SVGs directly from assets/icons/file-type/outlined.
// Prefix mask IDs so multiple instances cannot reference each other's masks.
export default function UploadFileIcon({ item }) {
  const id = useId().replace(/:/g, '');
  const name = libraryFileIcon(item).split('/').pop()
    .replace('cvs.svg', 'sheet.svg').replace('music.svg', 'audio-list.svg').replace('unkown.svg', 'txt.svg');
  const source = UPLOAD_FILE_SVGS[name] || UPLOAD_FILE_SVGS['txt.svg'];
  const markup = source.replace(/id="([^"]+)"/g, (_, value) => `id="${id}-${value}"`)
    .replace(/url\(#([^)]+)\)/g, (_, value) => `url(#${id}-${value})`);
  return <span className="ab-upload-file-icon" aria-hidden="true" dangerouslySetInnerHTML={{__html:markup}}/>;
}
