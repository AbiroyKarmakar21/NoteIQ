import "./globals.css";
export const metadata = { title: "NoteIQ", description: "Practice questions from your own notes" };
export default function Layout({ children }) {
  return (<html lang="en"><body>{children}</body></html>);
}