import React from "react";
import SimpleMasterPage from "../../components/masters/SimpleMasterPage";

export default function RoleMaster() {
  return (
    <SimpleMasterPage
      endpoint="/RoleMaster"
      title="Role"
      subtitle="Manage roles used to filter employees in hierarchy setups"
      icon="🧑‍💼"
      accent="#2563EB"
      extraFields={[
        {
          key: "levelMasterId",
          label: "Level",
          type: "select",
          optionsEndpoint: "/LevelMaster/active",
          optionValueKey: "id",
          optionLabelKey: "name",
          placeholder: "Select level",
        },
      ]}
    />
  );
}