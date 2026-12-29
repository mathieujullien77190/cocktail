export type PopupProps = { title: string; /** Le bouton principal. */ action: string; /** Le bouton pour refuser. */ cancel: string; onAction: () => void; onClose: () => void }
