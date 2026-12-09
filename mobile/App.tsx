import { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ResourceCard from './src/components/ResourceCard';
import ResourceDetails from './src/components/ResourceDetails';
import { resources } from './src/data/resources';

export default function App() {
  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});

  function toggleFavorite(id: number) {
    setFavorites(previous => ({
      ...previous,
      [id]: !previous[id],
    }));
  }

  function saveNote(id: number, text: string) {
    setNotes(previous => ({
      ...previous,
      [id]: text,
    }));
  }

  const selected = resources.find(resource => resource.id === selectedId);

  if (selectedId !== null) {
    if (!selected) {
      return (
        <SafeAreaProvider>
          <SafeAreaView style={styles.screen}>
            <Text style={styles.emptyText}>Ресурс не знайдено</Text>
            <Pressable
              onPress={() => setSelectedId(null)}
              style={styles.clearButton}
              accessibilityRole="button"
            >
              <Text style={styles.clearButtonText}>До каталогу</Text>
            </Pressable>
          </SafeAreaView>
        </SafeAreaProvider>
      );
    }

    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen}>
          <ResourceDetails
            key={selected.id}
            resource={selected}
            savedNote={notes[selected.id] ?? ''}
            onSave={text => saveNote(selected.id, text)}
            onBack={() => setSelectedId(null)}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const term = query.trim().toLowerCase();
  const visible = resources.filter(resource =>
    resource.title.toLowerCase().includes(term)
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Image
            source={require('./assets/resource.png')}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel="Навчальний ресурс"
          />
          <Text style={styles.heading}>Мій каталог навчання</Text>
        </View>

        <Text style={styles.label}>Пошук за назвою</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          accessibilityLabel="Пошук за назвою"
          placeholder="Введіть частину назви..."
          style={styles.input}
        />

        <View style={styles.summaryRow}>
          <Text style={styles.countText}>Знайдено: {visible.length}</Text>
          <Pressable
            onPress={() => setQuery('')}
            style={styles.clearButton}
            accessibilityRole="button"
          >
            <Text style={styles.clearButtonText}>Очистити пошук</Text>
          </Pressable>
        </View>

        <FlatList
          data={visible}
          extraData={favorites}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ResourceCard
              resource={item}
              isFavorite={Boolean(favorites[item.id])}
              onToggle={() => toggleFavorite(item.id)}
              onOpen={() => setSelectedId(item.id)}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Збігів не знайдено. Змініть запит або натисніть «Очистити пошук».
            </Text>
          }
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F0F4F8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  image: {
    width: 48,
    height: 48,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  countText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
  },
  clearButton: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minHeight: 40,
    justifyContent: 'center',
  },
  clearButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  list: {
    gap: 12,
    paddingBottom: 24,
  },
  emptyText: {
    fontSize: 16,
    color: '#475569',
    textAlign: 'center',
    marginTop: 24,
  },
});
