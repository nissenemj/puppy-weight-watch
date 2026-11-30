import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Plus, Clock, MapPin, Star, Scale, Activity } from '@/utils/iconImports';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { EmptyState } from '@/components/EmptyState';
import AddTimelineDialog from './AddTimelineDialog';
import { formatDay } from '@/features/annual-book/model';
import { formatKg } from '@/features/annual-book/growth';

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
  bookId: string;
  dogId?: string;
}

const isLinkedWeight = (entry: TimelineEntry) =>
  entry.entry_type === 'weight_measurement' &&
  typeof entry.metadata?.weight_entry_id === 'string';

const Timeline: React.FC<TimelineProps> = ({ bookId, dogId }) => {
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadTimelineEntries();
  }, [bookId, dogId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadTimelineEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('timeline_entries')
        .select('*')
        .eq('book_id', bookId)
        .order('entry_date', { ascending: false });

      if (error) {
        console.error('Error loading timeline:', error);
        toast({
          title: "Virhe",
          description: "Aikajanan lataaminen epäonnistui",
          variant: "destructive",
        });
        return;
      }

      let timeline = (data as TimelineEntry[]) || [];
      if (dogId && timeline.some(isLinkedWeight)) {
        // Automatic timeline rows store a snapshot from when the measurement was inserted.
        const { data: weights, error: weightError } = await supabase
          .from('weight_entries')
          .select('id,date,weight')
          .eq('dog_id', dogId);
        if (weightError) throw weightError;

        const byId = new Map(weights.map((weight) => [weight.id, weight]));
        timeline = timeline
          .flatMap((entry) => {
            if (!isLinkedWeight(entry)) return [entry];
            const weight = byId.get(String(entry.metadata.weight_entry_id));
            if (!weight) return [];
            return [{
              ...entry,
              title: 'Painomittaus',
              description: undefined,
              entry_date: weight.date,
              metadata: { ...entry.metadata, weight_kg: weight.weight },
            }];
          })
          .sort((a, b) => b.entry_date.localeCompare(a.entry_date));
      }
      setEntries(timeline);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl shadow-lg p-6">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-lg p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-sans font-bold text-gray-800 mb-2 flex items-center gap-3">
              <Calendar className="w-8 h-8 text-orange-500" />
              Pennun aikajana 📚
            </h2>
            <p className="text-gray-600">
              Tallenna pennun tärkeimmät hetket ja muistot
            </p>
          </div>
          {entries.length > 0 && (
            <button
              onClick={() => setShowAddDialog(true)}
              className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Lisää merkintä
            </button>
          )}
        </div>
      </motion.div>

      <div className="space-y-4">
        {entries.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Ei vielä merkintöjä"
            description="Aloita pennun tarinan tallentaminen lisäämällä ensimmäinen aikajanan merkintä. Voit tallentaa tärkeitä hetkiä, virstanpylväitä ja muistoja."
            actionLabel="Lisää ensimmäinen merkintä"
            onAction={() => setShowAddDialog(true)}
            variant="info"
          />
        ) : (
          entries.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-orange-50 rounded-xl p-4 border border-orange-100"
            >
              <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  entry.entry_type === 'weight_measurement' 
                    ? 'bg-blue-500' 
                    : 'bg-orange-500'
                }`}>
                  {entry.entry_type === 'weight_measurement' ? (
                    <Scale className="w-5 h-5 text-white" />
                  ) : entry.is_highlight ? (
                    <Star className="w-5 h-5 text-white" />
                  ) : (
                    <Clock className="w-5 h-5 text-white" />
                  )}
                </div>
              </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{entry.title}</h4>
                  {entry.description && (
                    <p className="text-gray-600 text-sm mt-1">{entry.description}</p>
                  )}
                  {/* Näytä ylimääräistä tietoa painomittauksille */}
                  {entry.entry_type === 'weight_measurement' && entry.metadata?.weight_kg !== undefined && (
                    <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 text-sm text-blue-700">
                        <Activity className="w-4 h-4" />
                        <span className="font-medium">{formatKg(Number(entry.metadata.weight_kg))} kg</span>
                        {!!entry.metadata.auto_generated && (
                          <span className="text-xs text-blue-500">(Automaattinen merkintä)</span>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDay(entry.entry_date.slice(0, 10))}
                    </span>
                    <span className="capitalize">
                      {entry.entry_type === 'weight_measurement' ? 'Painomittaus' : entry.entry_type}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AddTimelineDialog
        isOpen={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        bookId={bookId}
        onEntryAdded={loadTimelineEntries}
      />
    </div>
  );
};

export default Timeline;
