import SellForm from "@/components/SellForm";
export const metadata = { title: "Edit your listing", robots: { index: false } };
export default async function Page({ params }) {
  const { id } = await params;
  return <div className="wrap"><SellForm editId={/^[a-z0-9]{15}$/.test(id) ? id : "invalid00000000"} /></div>;
}
