export default function ErrorNote({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
      {message}
    </p>
  );
}
