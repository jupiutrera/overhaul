export default function Toast({ message, type }: { message: string; type: string }) {
  return <div className={'toast toast-' + type}>{message}</div>
}
