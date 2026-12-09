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
import config from './src/api-config.json';
import ResourceCard from './src/components/ResourceCard';
import ResourceDetails from './src/components/ResourceDetails';
import { resources as initialResources } from './src/data/resources';
import { loadCatalog } from './src/lib/api';
import type { Resource } from './src/types';

export default function App() {
  const [resources, setResources] = useState<Resource[]>(initialResources);
  const [studentCode, setStudentCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);

  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});

  async function refresh(url = config.success, timeoutMs = 8000) {
    setLoading(true);
    setError('');
    try {
      const next = await loadCatalog(url, studentCode, timeoutMs);
      setResources(next);
      setHasLoaded(true);
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : 'Невідома помилка запиту.';
      setError(`${message} (попередні дані каталогу збережено)`);
    } finally {
      setLoading(false);
    }
  }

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
  const canRefresh = studentCode.trim().length > 0 && !loading;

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

        <Text style={styles.label}>Код студента</Text>
        <View style={styles.apiRow}>
          <TextInput
            value={studentCode}
            onChangeText={setStudentCode}
            secureTextEntry
            accessibilityLabel="Код студента"
            placeholder="Введіть код доступу..."
            style={[styles.input, styles.codeInput]}
          />
          <Pressable
            onPress={() => refresh()}
            disabled={!canRefresh}
            style={[
              styles.refreshButton,
              !canRefresh && styles.refreshButtonDisabled,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.refreshButtonText}>
              {loading ? 'Оновлення...' : 'Оновити каталог'}
            </Text>
          </Pressable>
        </View>

        {!studentCode.trim() ? (
          <Text style={styles.hintText}>
            Отримайте індивідуальний код у викладача, щоб завантажити серверний
            каталог.
          </Text>
        ) : null}

        <Text style={styles.statusText} accessibilityLiveRegion="polite">
          {loading
            ? 'Завантаження каталогу з сервера...'
            : hasLoaded
              ? 'Дані завантажено з навчального API.'
              : 'Показано локальні запасні дані.'}
        </Text>

        {error ? (
          <Text style={styles.errorText} accessibilityLiveRegion="polite">
            Помилка: {error}
          </Text>
        ) : null}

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
              {hasLoaded && resources.length === 0
                ? 'Сервер повернув порожній каталог.'
                : 'Збігів не знайдено. Змініть запит або натисніть «Очистити пошук».'}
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
    marginBottom: 14,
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
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
  },
  apiRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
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
  codeInput: {
    flex: 1,
    marginBottom: 0,
  },
  refreshButton: {
    backgroundColor: '#0F4C81',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 8,
    minHeight: 48,
    justifyContent: 'center',
  },
  refreshButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  hintText: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0D9488',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B91C1C',
    marginBottom: 8,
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
