import { DesignHubClient } from "@/components/design/design-hub-client";
import { HubPageHeader } from "@/components/hub/hub-page-header";

export default function DesignHubPage() {
  return (
    <>
      <HubPageHeader
        title="Design Hub"
        description="IA · User Flow · Wireframe · UI · UX · Prototype · Design System — Rimvio Hub MVP 산출물을 화면과 코드 SSOT에 연결합니다."
      />
      <DesignHubClient />
    </>
  );
}
