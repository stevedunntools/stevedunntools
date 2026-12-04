import { toolPageMetadata } from "@/lib/tool-metadata";
import ToolPage from "@/components/tool-page";
import WageSalaryConverterClient from "./client";

export const metadata = toolPageMetadata("wage-salary-converter");

export default function Page() {
  return (
    <ToolPage slug="wage-salary-converter">
      <WageSalaryConverterClient />
    </ToolPage>
  );
}
