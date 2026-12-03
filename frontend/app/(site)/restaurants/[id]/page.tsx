import type { Metadata } from "next";
import { RestaurantDetailPage } from "@/modules/restaurant";

export const metadata: Metadata = {
  title: "Restaurante | EcoBite",
};

export default async function Page({ params }: PageProps<"/restaurants/[id]">) {
  const { id } = await params;
  return <RestaurantDetailPage id={id} />;
}
