import React from "react";
import SimpleMasterPage from "../../components/masters/SimpleMasterPage";

export default function LevelMaster() {
  return (
    <SimpleMasterPage
      endpoint="/LevelMaster"
      title="Level"
      subtitle="Manage levels used to filter employees in hierarchy setups"
      icon="📶"
      accent="#0D9488"
      extraFields={[{ key: "rankOrder", label: "Rank Order", type: "number", placeholder: "1" }]}
    />
  );
}