import { useState, useEffect, useCallback, useMemo } from "react";
import { getRuntimeSchema, saveRuntimeValues } from "../api/dynamicFormApi";

export function useDynamicRuntimeForm({ module, entity, recordId = null, onSaved = null }) {
  const [schema, setSchema] = useState(null);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load schema and existing record values
  const loadSchema = useCallback(async () => {
    if (!module) return;
    setLoading(true);
    try {
      const data = await getRuntimeSchema(module, entity || module, recordId);
      if (data) {
        setSchema(data);
        const initial = {};
        // Set default values from field definitions
        (data.fields || []).forEach((f) => {
          if (f.defaultValue != null && f.defaultValue !== "") {
            initial[f.fieldKey] = f.defaultValue;
          }
        });
        // Override with loaded record values if present
        if (data.recordValues) {
          Object.assign(initial, data.recordValues);
        }
        setValues(initial);
      } else {
        setSchema(null);
        setValues({});
      }
    } catch (err) {
      console.warn("Dynamic form schema not found or failed to load:", err);
      setSchema(null);
    } finally {
      setLoading(false);
    }
  }, [module, entity, recordId]);

  useEffect(() => {
    loadSchema();
  }, [loadSchema]);

  // Handle single field change
  const handleFieldChange = useCallback((fieldKey, value) => {
    setValues((prev) => ({ ...prev, [fieldKey]: value }));
    setErrors((prev) => {
      if (prev[fieldKey]) {
        const next = { ...prev };
        delete next[fieldKey];
        return next;
      }
      return prev;
    });
  }, []);

  // Conditional Logic Engine - dynamically compute visibility, requirement, and disabled state
  const fieldStates = useMemo(() => {
    if (!schema || !schema.fields) return {};

    const states = {};
    schema.fields.forEach((f) => {
      states[f.fieldKey] = {
        visible: !f.hidden,
        required: !!f.required,
        disabled: !!f.disabled,
      };
    });

    if (!schema.rules || schema.rules.length === 0) return states;

    schema.rules.forEach((rule) => {
      if (!rule.active) return;
      try {
        const conditions = typeof rule.conditionsJson === "string" ? JSON.parse(rule.conditionsJson) : (rule.conditionsJson || []);
        const actions = typeof rule.actionsJson === "string" ? JSON.parse(rule.actionsJson) : (rule.actionsJson || []);

        if (conditions.length === 0 || actions.length === 0) return;

        const isAnd = (rule.logicalOperator || "AND").toUpperCase() === "AND";
        const condResults = conditions.map((cond) => {
          const val = values[cond.sourceField] ?? "";
          const targetVal = cond.value ?? "";
          switch ((cond.operator || "EQUALS").toUpperCase()) {
            case "EQUALS":
              return String(val).toLowerCase() === String(targetVal).toLowerCase();
            case "NOT_EQUALS":
              return String(val).toLowerCase() !== String(targetVal).toLowerCase();
            case "CONTAINS":
              return String(val).toLowerCase().includes(String(targetVal).toLowerCase());
            case "DOES_NOT_CONTAIN":
              return !String(val).toLowerCase().includes(String(targetVal).toLowerCase());
            case "GREATER_THAN":
              return parseFloat(val) > parseFloat(targetVal);
            case "LESS_THAN":
              return parseFloat(val) < parseFloat(targetVal);
            case "IS_EMPTY":
              return val == null || String(val).trim() === "";
            case "IS_NOT_EMPTY":
              return val != null && String(val).trim() !== "";
            default:
              return false;
          }
        });

        const isRuleSatisfied = isAnd ? condResults.every(Boolean) : condResults.some(Boolean);

        if (isRuleSatisfied) {
          actions.forEach((act) => {
            const target = states[act.targetField];
            if (!target) return;
            switch ((act.action || "").toUpperCase()) {
              case "SHOW":
                target.visible = true;
                break;
              case "HIDE":
                target.visible = false;
                break;
              case "MAKE_REQUIRED":
                target.required = true;
                break;
              case "MAKE_OPTIONAL":
                target.required = false;
                break;
              case "ENABLE":
                target.disabled = false;
                break;
              case "DISABLE":
                target.disabled = true;
                break;
              default:
                break;
            }
          });
        }
      } catch (err) {
        console.warn("Failed to evaluate conditional rule:", rule.ruleName, err);
      }
    });

    return states;
  }, [schema, values]);

  // Client-side validation
  const validate = useCallback(() => {
    if (!schema || !schema.fields) return true;
    const newErrors = {};

    schema.fields.forEach((f) => {
      const state = fieldStates[f.fieldKey] || { visible: true, required: !!f.required };
      if (!state.visible) return; // Do not validate hidden fields

      const val = values[f.fieldKey];
      const isBlank = val == null || (typeof val === "string" && val.trim() === "");

      if (state.required && isBlank) {
        newErrors[f.fieldKey] = `${f.fieldLabel} is required`;
        return;
      }

      if (!isBlank && typeof val === "string") {
        if (f.minLength != null && val.length < f.minLength) {
          newErrors[f.fieldKey] = `Must be at least ${f.minLength} characters`;
          return;
        }
        if (f.maxLength != null && val.length > f.maxLength) {
          newErrors[f.fieldKey] = `Cannot exceed ${f.maxLength} characters`;
          return;
        }
        if (f.regexPattern) {
          try {
            const regex = new RegExp(f.regexPattern);
            if (!regex.test(val)) {
              newErrors[f.fieldKey] = f.regexMessage || "Invalid format";
              return;
            }
          } catch (e) { }
        }
      }

      if (!isBlank && (f.fieldType === "NUMBER" || f.fieldType === "DECIMAL" || f.fieldType === "CURRENCY")) {
        const num = parseFloat(val);
        if (isNaN(num)) {
          newErrors[f.fieldKey] = "Must be a valid number";
          return;
        }
        if (f.minValue != null && num < f.minValue) {
          newErrors[f.fieldKey] = `Minimum value is ${f.minValue}`;
          return;
        }
        if (f.maxValue != null && num > f.maxValue) {
          newErrors[f.fieldKey] = `Maximum value is ${f.maxValue}`;
          return;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [schema, values, fieldStates]);

  // Persist values to backend
  const saveValues = useCallback(
    async (targetRecordId) => {
      const recId = targetRecordId || recordId;
      if (!recId) {
        throw new Error("No record ID provided to save dynamic values");
      }
      if (!schema || !schema.fields || schema.fields.length === 0) {
        return; // No custom fields to save
      }

      const isValid = validate();
      if (!isValid) {
        throw new Error("Please correct dynamic field validation errors");
      }

      setSaving(true);
      try {
        const saved = await saveRuntimeValues(
          schema.targetModule,
          schema.targetEntity,
          recId,
          values
        );
        if (onSaved) onSaved(saved);
        return saved;
      } finally {
        setSaving(false);
      }
    },
    [recordId, schema, values, validate, onSaved]
  );

  return {
    schema,
    values,
    setValues,
    errors,
    setErrors,
    fieldStates,
    loading,
    saving,
    handleFieldChange,
    validate,
    saveValues,
    reload: loadSchema,
    hasDynamicFields: !!(schema && schema.fields && schema.fields.length > 0),
  };
}
