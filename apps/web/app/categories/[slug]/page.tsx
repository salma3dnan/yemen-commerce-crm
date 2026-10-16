import StorePage from "@/components/store-page";
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <StorePage kind="category" slug={slug}/>}
