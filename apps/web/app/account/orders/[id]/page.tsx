import StorePage from "@/components/store-page";
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <StorePage kind="order" slug={id}/>}
