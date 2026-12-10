-- Repertoire (gig song list) shown on /hire/repertoire and edited in /admin/repertoire.
--
-- Headings (Classical, Modern, ...) are rows in repertoire_categories so the
-- admin can add, rename, reorder and delete them. A heading that still has
-- songs cannot be deleted (ON DELETE RESTRICT), so no song is lost by accident.

BEGIN;

CREATE TABLE repertoire_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (length(trim(name)) > 0),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE repertoire_pieces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES repertoire_categories(id) ON DELETE RESTRICT,
  title TEXT NOT NULL CHECK (length(trim(title)) > 0),
  -- Composer (classical) or the artist the song is known by (modern). Optional.
  artist TEXT,
  movements TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_repertoire_pieces_category ON repertoire_pieces(category_id);

-- Row Level Security: anyone can read (public page); only signed-in admins write.
ALTER TABLE repertoire_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE repertoire_pieces ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view repertoire categories"
ON repertoire_categories FOR SELECT
TO public
USING (true);

CREATE POLICY "Authenticated users can manage repertoire categories"
ON repertoire_categories FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Public can view repertoire pieces"
ON repertoire_pieces FOR SELECT
TO public
USING (true);

CREATE POLICY "Authenticated users can manage repertoire pieces"
ON repertoire_pieces FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Seed: the list that was hard-coded in lib/repertoire.ts until now.
INSERT INTO repertoire_categories (name, sort_order) VALUES
  ('Classical', 0),
  ('Modern', 1);

INSERT INTO repertoire_pieces (category_id, title, artist, movements) VALUES
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Adagio Cantabile (Pathétique Sonata)', 'Ludwig van Beethoven', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Air on the G String', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Allegro con spirito', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Alleluia (Exsultate, jubilate)', 'Wolfgang Amadeus Mozart', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Andante', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Andante Festivo', 'Jean Sibelius', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Andante from Piano Concerto No. 21', 'Wolfgang Amadeus Mozart', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Aria', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Aria', 'George Frideric Handel', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Arioso', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Ave Maria', 'Franz Schubert', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Ave Verum Corpus', 'Wolfgang Amadeus Mozart', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Brandenburg Concerto No. 2', 'Johann Sebastian Bach', ARRAY['1st Movement']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Brandenburg Concerto No. 3', 'Johann Sebastian Bach', ARRAY['1st Movement', '2nd Movement']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Bridal Chorus (Here Comes the Bride)', 'Richard Wagner', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Canon in D', 'Johann Pachelbel', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Cavalleria Rusticana: Intermezzo', 'Pietro Mascagni', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Chorale', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Cibell', 'Henry Purcell', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Clair de Lune', 'Claude Debussy', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Concerning Hobbits (The Lord of the Rings)', 'Howard Shore', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Concerto for Two Violins in D Minor ("Double")', 'Johann Sebastian Bach', ARRAY['1st Movement', '2nd Movement']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Concerto Grosso', 'Antonio Vivaldi', ARRAY['Allegro', 'Largo & Allegro']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Danny Boy (cello feature)', 'Traditional Irish', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Divertimento', NULL, ARRAY['1st Movement, Allegro', '2nd Movement, Andante', '3rd Movement, Presto']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Divertimento in D', 'Wolfgang Amadeus Mozart', ARRAY['1st Movement, Allegro', '2nd Movement, Andante', '3rd Movement, Presto']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Eine kleine Nachtmusik', 'Wolfgang Amadeus Mozart', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Five Novelettes, Op. 15', 'Alexander Glazunov', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Flower Duet (Lakmé)', 'Léo Delibes', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Für Elise', 'Ludwig van Beethoven', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Gabriel''s Oboe (The Mission)', 'Ennio Morricone', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Gavotte', 'Christoph Willibald Gluck', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'The Girl with the Flaxen Hair', 'Claude Debussy', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Gymnopédie No. 1', 'Erik Satie', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Hornpipe (Water Music)', 'George Frideric Handel', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Humoresque', 'Antonín Dvořák', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Hymne', 'Vangelis', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Jesu, Joy of Man''s Desiring', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'La Réjouissance (Music for the Royal Fireworks)', 'George Frideric Handel', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Largo (Ombra mai fu)', 'George Frideric Handel', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'A Little Spring Music', 'Antonio Vivaldi', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Loure from Cello Suite No. 3', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Love Song', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Lullaby', 'George Gershwin', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'March from The Marriage of Figaro', 'Wolfgang Amadeus Mozart', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Méditation (Thaïs)', 'Jules Massenet', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Minuet', 'Christoph Willibald Gluck', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Minuetto', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Minuetto: Allegretto', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Nocturne in E-flat', 'Frédéric Chopin', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'O mio babbino caro', 'Giacomo Puccini', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Ode to Joy', 'Ludwig van Beethoven', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Overture to The Marriage of Figaro', 'Wolfgang Amadeus Mozart', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Paddy in the Smoke', 'Traditional Irish', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Panis Angelicus', 'César Franck', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Presto', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Rhapsody on a Theme of Paganini', 'Sergei Rachmaninoff', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Rigaudon (Holberg Suite)', 'Edvard Grieg', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Romanza: Andante', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Rondeau', 'Jean-Joseph Mouret', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Serenade', 'Joseph Haydn', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Sheep May Safely Graze', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Sleeping Beauty Waltz', 'Pyotr Ilyich Tchaikovsky', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Sonata in F', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Spring (The Four Seasons)', 'Antonio Vivaldi', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'St. Paul''s Suite', 'Gustav Holst', ARRAY['1st Movement, Vivace', '2nd Movement, Presto', '3rd Movement, Andante con moto', '4th Movement, Allegro']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'String Quartet in G, K. 156', 'Wolfgang Amadeus Mozart', ARRAY['1st Movement, Presto', '2nd Movement, Adagio', '3rd Movement, Adagio', '4th Movement, Minuetto']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'String Quartet No. 2', 'Alexander Borodin', ARRAY['1st Movement', '2nd Movement, Adagio']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'String Quartet No. 3', 'Joseph Haydn', ARRAY['1st Movement']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'String Quartet No. 12, "American"', 'Antonín Dvořák', ARRAY['1st Movement', '2nd Movement, Lento', '3rd Movement, Molto vivace', '4th Movement, Finale']),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'The Cuckoo', 'Louis-Claude Daquin', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Theme from Symphony No. 1', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Three Little Maids (The Mikado)', 'Gilbert & Sullivan', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Träumerei', 'Robert Schumann', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Trumpet Tune', 'Henry Purcell', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Trumpet Voluntary', 'Jeremiah Clarke', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Two Gavottes', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Vocalise', 'Sergei Rachmaninoff', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Wachet auf (Sleepers, Wake)', 'Johann Sebastian Bach', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Wedding March', 'Felix Mendelssohn', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Wedding March (cello solo)', 'Felix Mendelssohn', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Classical'), 'Winter (The Four Seasons)', 'Antonio Vivaldi', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'All of Me', 'John Legend', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'All You Need Is Love', 'The Beatles', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'As Time Goes By (Casablanca)', 'Herman Hupfeld', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Ashokan Farewell', 'Jay Ungar', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Be Still, My Soul (Finlandia)', 'Jean Sibelius', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Beauty and the Beast', 'Alan Menken', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Best Day of My Life', 'American Authors', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Can''t Help Falling in Love', 'Elvis Presley', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Can''t Take My Eyes Off You', 'Frankie Valli', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Edelweiss (The Sound of Music)', 'Rodgers & Hammerstein', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Enchanted', 'Taylor Swift', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Every Breath You Take', 'The Police', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), '(Everything I Do) I Do It for You', 'Bryan Adams', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Firework', 'Katy Perry', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Game of Thrones Theme', 'Ramin Djawadi', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Grow Old with Me', 'John Lennon', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Hallelujah', 'Leonard Cohen', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'He Loves and She Loves', 'George & Ira Gershwin', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Here Comes the Sun', 'The Beatles', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'I Gotta Feeling', 'The Black Eyed Peas', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'I See the Light (Tangled)', 'Alan Menken', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'I''m Yours', 'Jason Mraz', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'La Vie en Rose', 'Édith Piaf', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Let It Go (Frozen)', 'Kristen Anderson-Lopez & Robert Lopez', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Love Story', 'Taylor Swift', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Married Life (Up)', 'Michael Giacchino', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'A Million Dreams (The Greatest Showman)', 'Pasek & Paul', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Montero (Call Me by Your Name)', 'Lil Nas X', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'The Music of the Night (The Phantom of the Opera)', 'Andrew Lloyd Webber', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Oh, What a Beautiful Mornin'' (Oklahoma!)', 'Rodgers & Hammerstein', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'One Hand, One Heart (West Side Story)', 'Leonard Bernstein', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'One Moment in Time', 'Whitney Houston', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Only Time', 'Enya', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Over the Rainbow (The Wizard of Oz)', 'Harold Arlen', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Paradise', 'Coldplay', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Perfect (cello feature)', 'Ed Sheeran', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Por una Cabeza', 'Carlos Gardel', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Rather Be', 'Clean Bandit', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Shallow (cello feature)', 'Lady Gaga & Bradley Cooper', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Simple Gifts', 'Traditional Shaker', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Somebody to Love', 'Queen', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Someone Like You', 'Adele', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Someone to Watch Over Me', 'George & Ira Gershwin', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Somewhere in Time', 'John Barry', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Somewhere Out There (An American Tail)', 'James Horner', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Such Great Heights', 'The Postal Service', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Summertime (Porgy and Bess)', 'George Gershwin', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Sunrise, Sunset (Fiddler on the Roof)', 'Jerry Bock', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Sweet Child O'' Mine', 'Guns N'' Roses', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Tango Toscana', NULL, '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'A Thousand Years', 'Christina Perri', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Time to Say Goodbye', 'Andrea Bocelli & Sarah Brightman', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Unchained Melody', 'The Righteous Brothers', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Unforgettable', 'Nat King Cole', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Valentine', 'Jim Brickman', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Viva la Vida', 'Coldplay', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'We Are Young', 'fun.', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'Wedding Song (There Is Love)', 'Noel Paul Stookey', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'What''s New', 'Bob Haggart & Johnny Burke', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'When You Wish Upon a Star (Pinocchio)', 'Leigh Harline', '{}'),
  ((SELECT id FROM repertoire_categories WHERE name = 'Modern'), 'You Raise Me Up', 'Josh Groban', '{}');

COMMIT;
