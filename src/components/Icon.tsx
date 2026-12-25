const PATHS = {
  shelf: 'M4 13h16M4 21h16M8 13V8M8 8C8 5 6 4 4 4c0 3 1 4 4 4Zm0 0c0-3 2-4 4-4 0 3-1 4-4 4ZM15 13V9h4v4',
  add: 'M12 5v14M5 12h14',
  home: 'M4 11l8-7 8 7v9H4ZM10 20v-6h4v6',
  back: 'M15 5l-7 7 7 7',
  camera: 'M4 8h4l1.5-3h5L16 8h4v11H4ZM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
  image: 'M4 5h16v14H4ZM4 16l5-5 4 4 2-2 5 5'
};

/** A small drawing next to a text, which says the same. */
export const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg
    width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
  >
    <path d={PATHS[name]} />
  </svg>
)
