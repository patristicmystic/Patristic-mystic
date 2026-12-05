export const kashvetiPanorama={
 id:'kashveti',title:'Kashveti Church',location:'Tbilisi, Georgia',credit:'Unrecognizablepineapple · 19 November 2023 · CC0 1.0',
 source:'https://commons.wikimedia.org/wiki/File:Kashveti_Church_inside_360.jpg',
 uri:'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Kashveti_Church_inside_360.jpg/3840px-Kashveti_Church_inside_360.jpg',
 original:'https://upload.wikimedia.org/wikipedia/commons/a/a1/Kashveti_Church_inside_360.jpg',
} as const;

export const lamariaPanorama={id:'lamaria',title:'Lamaria Church',location:'Ushguli, Georgia',credit:'Unrecognizablepineapple · 29 December 2024 · CC0 1.0',source:'https://commons.wikimedia.org/wiki/File:Lamaria_church_inside_360.jpg',uri:'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Lamaria_church_inside_360.jpg/3840px-Lamaria_church_inside_360.jpg',original:'https://upload.wikimedia.org/wikipedia/commons/0/07/Lamaria_church_inside_360.jpg'} as const;
export const sacredPanoramas=[kashvetiPanorama,lamariaPanorama];
export type SacredPanoramaScene=typeof sacredPanoramas[number];
