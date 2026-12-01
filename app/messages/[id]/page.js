import Chat from "./Chat";
export const metadata = { title: "Chat", robots: { index: false } };
export default async function Page({ params }) {
  const { id } = await params;
  return <div className="wrap"><Chat id={/^[a-z0-9]{15}$/.test(id) ? id : "invalid00000000"} /></div>;
}
