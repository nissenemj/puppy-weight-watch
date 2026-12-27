import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Book, Plus } from "lucide-react";
import AddMemoryDialog from "@/components/PuppyBook/AddMemoryDialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface BookChoice {
  id: string;
  title: string;
}

export default function DashboardMemory({ userId }: { userId: string }) {
  const [choices, setChoices] = useState<BookChoice[] | null>(null);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [savedBook, setSavedBook] = useState<BookChoice | null>(null);
  const [type, setType] = useState<"text" | "photo" | "event" | "milestone">("text");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const bookPicker = useRef<HTMLSelectElement>(null);
  const selectedBook = choices?.find(({ id }) => id === selectedBookId);

  // Focus the picker once React has mounted it after the book lookup.
  useEffect(() => {
    if (choices && choices.length > 1) bookPicker.current?.focus();
  }, [choices]);

  const openComposer = () => {
    setType("text");
    setComposerOpen(true);
    setSavedBook(null);
  };

  const addMemory = async () => {
    if (loading) return;
    if (selectedBook) {
      openComposer();
      return;
    }
    if (choices) {
      bookPicker.current?.focus();
      return;
    }
    setLoading(true);
    setLoadError(false);

    try {
      const { data, error } = await supabase
        .from("puppy_books")
        .select("id,title")
        .eq("owner_id", userId)
        .order("created_at", { ascending: true });
      if (error) throw error;

      const books = data ?? [];
      setChoices(books);
      if (books.length === 1) {
        setSelectedBookId(books[0].id);
        openComposer();
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="site-dashboard-memory" aria-labelledby="dashboard-memory">
      <h2 id="dashboard-memory">Päivän muisto</h2>
      <p>Tallenna kuva tai muutama sana suoraan pentukirjaan.</p>
      {choices && choices.length > 1 && (
        <div className="site-dashboard-memory-picker">
          <label htmlFor="dashboard-memory-book">Pentukirja</label>
          <select
            id="dashboard-memory-book"
            ref={bookPicker}
            value={selectedBookId}
            onChange={(event) => setSelectedBookId(event.target.value)}
          >
            <option value="">Valitse kirja</option>
            {choices.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
        </div>
      )}
      {choices?.length === 0 ? (
        <>
          <p role="status">Luo ensin oma pentukirja.</p>
          <Button asChild className="site-dashboard-memory-action">
            <Link to="/puppy-book">Luo pentukirja <Book size={18} aria-hidden="true" /></Link>
          </Button>
        </>
      ) : (
        <Button className="site-dashboard-memory-action" ref={launcher} onClick={addMemory} aria-disabled={loading}>
          {loading ? "Haetaan pentukirjaa…" : "Lisää päivän muisto"}
          <Plus size={18} aria-hidden="true" />
        </Button>
      )}
      {loadError && <p role="alert">Pentukirjoja ei voitu hakea. Yritä uudelleen.</p>}
      {savedBook && (
        <div className="site-dashboard-memory-saved">
          <p role="status">Muisto tallennettu kirjaan {savedBook.title}.</p>
          <Link className="site-link" to={`/puppy-book?kirja=${encodeURIComponent(savedBook.id)}`}>
            Avaa pentukirja
          </Link>
        </div>
      )}
      {selectedBook && (
        <AddMemoryDialog
          key={selectedBook.id}
          bookId={selectedBook.id}
          bookTitle={selectedBook.title}
          isOpen={composerOpen}
          onClose={() => setComposerOpen(false)}
          onMemoryAdded={() => setSavedBook(selectedBook)}
          onTypeChange={setType}
          returnFocusTo={launcher}
          type={type}
        />
      )}
    </section>
  );
}
