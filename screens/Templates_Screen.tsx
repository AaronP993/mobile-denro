import React, { useCallback, useEffect, useState } from "react";
import {
  View, Text, ScrollView, ActivityIndicator, RefreshControl, Button,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { supabase } from "../utils/supabase";

type Field = {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "textarea";
  required?: boolean;
  optionsApi?: string | null;
  validation?: { min?: number; max?: number };
  bind?: { table?: string; column?: string };
};
type Template = {
  id: number;
  form_type: string;
  version: number;
  title: string;
  schema: { meta?: any; fields: Field[] } | string; // JSONB or text
};

export default function TemplatesScreen() {
  const router = useRouter();
  const [tpl, setTpl] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplate = async () => {
    setError(null);
    try {
      const { data, error } = await supabase
        .from("form_templates")
        .select("id, form_type, version, title, schema")
        .eq("form_type", "enumerators_report")
        .eq("is_active", true)
        .order("version", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        setTpl(null);
        setError(error.message);
        return;
      }
      if (!data) {
        setTpl(null);
        setError("No active template");
        return;
      }

      // If schema is stored as TEXT, parse it
      // If it's JSON/JSONB, it's already an object.
      const schema =
        typeof data.schema === "string" ? JSON.parse(data.schema) : data.schema;

      const normalized = { ...data, schema } as Template;

      if (!schema || !Array.isArray(schema.fields)) {
        setTpl(null);
        setError("Template schema format is invalid.");
        return;
      }

      setTpl(normalized);
    } catch (e: any) {
      setTpl(null);
      setError(e?.message || "Network error while loading template.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchTemplate(); }, []);
  useFocusEffect(useCallback(() => { fetchTemplate(); }, []));

  const onRefresh = () => {
    setRefreshing(true);
    fetchTemplate();
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 24 }} />;

  return (
    <ScrollView
      style={{ padding: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 8 }}>
        Enumerator Template
      </Text>

      {error ? (
        <View style={{ backgroundColor: "#fee2e2", padding: 12, borderRadius: 8 }}>
          <Text style={{ color: "#991b1b" }}>{error}</Text>
          <View style={{ height: 8 }} />
          <Button title="Retry" onPress={fetchTemplate} />
        </View>
      ) : tpl ? (
        <View style={{ borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: "600" }}>{tpl.title}</Text>
          <Text style={{ opacity: 0.7 }}>
            Form type: {tpl.form_type} • Version: v{tpl.version}
          </Text>
          <View style={{ height: 8 }} />
          <Text style={{ fontWeight: "600", marginBottom: 4 }}>Fields</Text>
          {(tpl.schema as any).fields.slice(0, 8).map((f: Field) => (
            <Text key={f.key} style={{ opacity: 0.9 }}>
              • {f.label} ({f.type}{f.required ? ", required" : ""})
            </Text>
          ))}
          {(tpl.schema as any).fields.length > 8 && (
            <Text style={{ opacity: 0.6, marginTop: 4 }}>
              + {(tpl.schema as any).fields.length - 8} more…
            </Text>
          )}

          <View style={{ height: 14 }} />
          <Button title="Open Form" onPress={() => router.push("/form")} />
          <View style={{ height: 8 }} />
          <Button title="Refresh" onPress={fetchTemplate} />
        </View>
      ) : (
        <View style={{ padding: 12 }}>
          <Text>No active template found.</Text>
          <View style={{ height: 8 }} />
          <Button title="Reload" onPress={fetchTemplate} />
        </View>
      )}
    </ScrollView>
  );
}
