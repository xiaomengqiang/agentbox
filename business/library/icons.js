export function libraryFileIcon(item) {
  if(item.type==='文件夹')return '../assets/icons/file-type/filled/folder.svg';
  const ext=(item.name||'').split('.').pop().toLowerCase();
  const types={md:'markdown',txt:'txt',csv:'cvs',xlsx:'sheet',xls:'sheet',pptx:'ppt',ppt:'ppt',pdf:'pdf',docx:'docx',doc:'docx',html:'code',js:'code',zip:'zip',mp4:'video',mp3:'music'};
  if(['png','jpg','jpeg','webp','svg'].includes(ext))return '../assets/icons/file-type/filled/image.svg';
  const assets = {
    markdown: '../assets/icons/file-type/filled/markdown.svg',
    txt: '../assets/icons/file-type/filled/txt.svg',
    cvs: '../assets/icons/file-type/filled/cvs.svg',
    sheet: '../assets/icons/file-type/filled/sheet.svg',
    ppt: '../assets/icons/file-type/filled/ppt.svg',
    pdf: '../assets/icons/file-type/filled/pdf.svg',
    docx: '../assets/icons/file-type/filled/docx.svg',
    code: '../assets/icons/file-type/filled/code.svg',
    zip: '../assets/icons/file-type/filled/zip.svg',
    video: '../assets/icons/file-type/filled/video.svg',
    music: '../assets/icons/file-type/filled/music.svg',
    unkown: '../assets/icons/file-type/filled/unkown.svg',
  };
  return assets[types[ext] || 'unkown'];
}
