export function AccessDenied({ message }: { message: string }) {
  return <section><h1>Không có quyền truy cập</h1><p>{message}</p></section>;
}
