import React, { useState, useEffect } from "react";
import {
  Calendar,
  Footprints,
  Scale,
  Star,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useObservations } from "@/features/socialization/useObservations";
import {
  bookUrl,
  guideUrl,
  observationText,
} from "@/features/socialization/observations";
import { exerciseFor } from "@/features/socialization/field";
import "./timeline.css";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

import AddTimelineDialog from "./AddTimelineDialog";
import { formatDay } from "@/features/annual-book/model";
import { formatKg } from "@/features/annual-book/growth";

interface TimelineEntry {
  id: string;
  book_id: string;
  entry_type: string;
  title: string;
  description?: string;
  entry_date: string;
  metadata: Record<string, unknown>;
  is_highlight: boolean;
  created_by?: string;
  created_at: string;
  updated_at?: string;
}

interface TimelineProps {
  owner: string;
  bookId: string;
  dogId?: string;
}

const isLinkedWeight = (entry: TimelineEntry) =>
  entry.entry_type === "weight_measurement" &&
  typeof entry.metadata?.weight_entry_id === "string";

const Timeline: React.FC<TimelineProps> = ({ bookId, dogId, owner }) => {
  const account = useObservations(owner, dogId ?? "");
  const [failed, setFailed] = useState(false);
  const [onlyObservations, setOnlyObservations] = useState(false);
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadTimelineEntries();
  }, [bookId, dogId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadTimelineEntries = async () => {
    try {
      setFailed(false);
      const { data, error } = await supabase
        .from("timeline_entries")
        .select("*")
        .eq("book_id", bookId)
        .order("entry_date", { ascending: false });

      if (error) {
        setFailed(true);
        toast({
          title: "Virhe",
          description: "Aikajanan lataaminen epäonnistui",
          variant: "destructive",
        });
        return;
      }

      let timeline = ((data as TimelineEntry[]) || []).filter(
        (r) => r.book_id === bookId,
      );
      if (dogId && timeline.some(isLinkedWeight)) {
        // Automatic timeline rows store a snapshot from when the measurement was inserted.
        const { data: weights, error: weightError } = await supabase
          .from("weight_entries")
          .select("id,date,weight")
          .eq("dog_id", dogId)
          .eq("user_id", owner);
        if (weightError) throw weightError;

        const byId = new Map(weights.map((weight) => [weight.id, weight]));
        timeline = timeline
          .flatMap((entry) => {
            if (!isLinkedWeight(entry)) return [entry];
            const weight = byId.get(String(entry.metadata.weight_entry_id));
            if (!weight) return [];
            return [
              {
                ...entry,
                title: "Painomittaus",
                description: undefined,
                entry_date: weight.date,
                metadata: { ...entry.metadata, weight_kg: weight.weight },
              },
            ];
          })
          .sort((a, b) => b.entry_date.localeCompare(a.entry_date));
      }
      setEntries(timeline);
    } catch (error) {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const observed = account.rows.map((row) => ({
    id: "observation-" + row.id,
    book_id: bookId,
    entry_date: row.date,
    entry_type: "socialization",
    title: exerciseFor(row.activity).title,
    description: observationText(row),
    is_highlight: false,
    metadata: {},
    created_at: new Date(row.recorded).toISOString(),
    observation: row.id,
  }));
  const items: Array<TimelineEntry & { observation?: string }> = [
    ...observed,
    ...(onlyObservations ? [] : entries),
  ].sort(
    (a, b) =>
      b.entry_date.slice(0, 10).localeCompare(a.entry_date.slice(0, 10)) ||
      (b.created_at ?? "").localeCompare(a.created_at ?? ""),
  );
  return (
    <section className="ob-timeline" aria-label="Pennun aikajana">
      <div className="ob-title">
        <h2>Pennun aikajana</h2>
        <button
          type="button"
          className="journal-text-link"
          onClick={() => setShowAddDialog(true)}
        >
          <Plus size={16} aria-hidden />
          Lisää merkintä
        </button>
      </div>
      {dogId ? (
        <div className="ob-intro">
          <div>
            <span>
              <Footprints size={18} aria-hidden /> Sosiaalistaminen
            </span>
            <p>Kirjaa, mitä pentu huomasi ja mikä auttoi sitä rentoutumaan.</p>
          </div>
          <Link to={guideUrl(dogId, "harjoitus")}>
            Kirjaa havainto <ArrowUpRight size={17} aria-hidden />
          </Link>
        </div>
      ) : (
        <p>
          Tätä kirjaa ei ole yhdistetty koiraan. Valitse omalle koiralle luotu
          kirja nähdäksesi sen sosiaalistamishavainnot.
        </p>
      )}
      {dogId && (
        <div className="ob-modes" role="group" aria-label="Näytettävät hetket">
          <button
            type="button"
            aria-pressed={!onlyObservations}
            onClick={() => setOnlyObservations(false)}
          >
            Kaikki
          </button>
          <button
            type="button"
            aria-pressed={onlyObservations}
            onClick={() => setOnlyObservations(true)}
          >
            Havainnot ({observed.length})
          </button>
          <Link to={guideUrl(dogId)}>Päiväkirja</Link>
        </div>
      )}
      {(loading || account.loading) && <p role="status">Haetaan hetkiä…</p>}
      {failed && (
        <p role="alert">
          Aikajana ei latautunut kokonaan.{" "}
          <button onClick={loadTimelineEntries}>Yritä uudelleen</button>
        </p>
      )}
      {account.enabled && (account.failed || !account.online) && (
        <p role="alert">
          Havainnot eivät ehkä ole ajan tasalla.{" "}
          <button onClick={() => void account.refresh()}>
            Päivitä havainnot
          </button>
        </p>
      )}
      {!items.length &&
        !failed &&
        !account.failed &&
        !loading &&
        !account.loading && (
          <p>
            {onlyObservations
              ? "Tällä koiralla ei ole vielä havaintoja."
              : "Ei vielä merkintöjä"}
          </p>
        )}
      <ol aria-live="polite">
        {items.map((entry) => {
          const weight = entry.entry_type === "weight_measurement";
          const Icon = entry.observation
            ? Footprints
            : weight
              ? Scale
              : entry.is_highlight
                ? Star
                : Calendar;
          return (
            <li key={entry.id}>
              <div className="ob-symbol">
                <Icon size={18} aria-hidden />
              </div>
              <div>
                <div className="ob-date">
                  <time dateTime={entry.entry_date.slice(0, 10)}>
                    {formatDay(entry.entry_date.slice(0, 10))}
                  </time>
                  {entry.observation && <span>Sosiaalistaminen</span>}
                </div>
                <h3>{entry.title}</h3>
                {entry.description && <p>{entry.description}</p>}
                {weight && entry.metadata?.weight_kg !== undefined && (
                  <strong>
                    {formatKg(Number(entry.metadata.weight_kg))} kg
                  </strong>
                )}
                {entry.observation && (
                  <Link to={bookUrl(bookId, "kasvu", entry.observation)}>
                    Näytä kasvutarinassa <ArrowUpRight size={16} aria-hidden />
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <AddTimelineDialog
        isOpen={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        bookId={bookId}
        onEntryAdded={loadTimelineEntries}
      />
    </section>
  );
};

export default Timeline;
