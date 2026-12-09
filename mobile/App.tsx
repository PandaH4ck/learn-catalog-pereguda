import { useEffect, useState } from 'react';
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
import {
  emptySavedData,
  loadSavedData,
  saveSavedData,
  type SavedData,
} from './src/lib/storage';
import type { Resource } from './src/types';

export default function App() {
  const [resources, setResources] = useState<Resource[]>(initialResources);
  const [studentCode, setStudentCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);

  const [saved, setSaved] = useState<SavedData>(emptySavedData);
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [saving, setSaving] = useState(false);

  const [viewMode, setViewMode] = useState<'catalog' | 'favorites'>('catalog');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  async function initStorage() {
    setStorageReady(false);
    setStorageError('');
    try {
      const data = await loadSavedData();
      setSaved(data);
      setStorageReady(true);
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : 'Помилка читання сховища.';
      setStorageError(message);
    }
  }

  useEffect(() => {
    void initStorage();
  }, []);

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

  async function toggleFavorite(id: number) {
    if (!storageReady || saving) return;
    setSaving(true);
    try {
      const nextFavorites = { ...saved.favorites };
      if (nextFavorites[id]) {
        delete nextFavorites[id];
      } else {
        nextFavorites[id] = true;
      }
      const next: SavedData = {
        ...saved,
        favorites: nextFavorites,
      };
      await saveSavedData(next);
      setSaved(next);
    } finally {
      setSaving(false);
    }
  }

  async function saveNote(id: number, text: string) {
    if (!storageReady || saving) return;
    setSaving(true);
    try {
      const next: SavedData = {
        ...saved,
        notes: {
          ...saved.notes,
          [id]: text,
        },
      };
      await saveSavedData(next);
      setSaved(next);
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(id: number) {
    if (!storageReady || saving) return;
    setSaving(true);
    try {
      const nextNotes = { ...saved.notes };
      delete nextNotes[id];
      const next: SavedData = {
        ...saved,
        notes: nextNotes,
      };
      await saveSavedData(next);
      setSaved(next);
    } finally {
      setSaving(false);
    }
  }

  if (!storageReady) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen}>
          <Text style={styles.heading}>Мій каталог навчання</Text>
          {storageError ? (
            <View>
              <Text style={styles.errorText}>
                Помилка відновлення даних: {storageError}
              </Text>
              <Pressable
                onPress={() => void initStorage()}
                style={styles.refreshButton}
                accessibilityRole="button"
              >
                <Text style={styles.refreshButtonText}>Повторити читання</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.statusText}>Відновлюємо дані...</Text>
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    );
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
            savedNote={saved.notes[selected.id] ?? ''}
            saving={saving}
            onSave={text => saveNote(selected.id, text)}
            onDelete={() => deleteNote(selected.id)}
            onBack={() => setSelectedId(null)}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const term = query.trim().toLowerCase();
  const baseList =
    viewMode === 'favorites'
      ? resources.filter(r => Boolean(saved.favorites[r.id]))
      : resources;
  const visible = baseList.filter(resource =>
    resource.title.toLowerCase().includes(term)
  );
  const missingFavoriteIds = Object.keys(saved.favorites)
    .map(Number)
    .filter(id => !resources.some(r => r.id === id));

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

        <View style={styles.tabs}>
          <Pressable
            onPress={() => setViewMode('catalog')}
            style={[
              styles.tabButton,
              viewMode === 'catalog' && styles.tabButtonActive,
            ]}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.tabText,
                viewMode === 'catalog' && styles.tabTextActive,
              ]}
            >
              Каталог
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setViewMode('favorites')}
            style={[
              styles.tabButton,
              viewMode === 'favorites' && styles.tabButtonActive,
            ]}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.tabText,
                viewMode === 'favorites' && styles.tabTextActive,
              ]}
            >
              Обране ({Object.keys(saved.favorites).length})
            </Text>
          </Pressable>
        </View>

        {viewMode === 'catalog' ? (
          <>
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
                onPress={() => void refresh()}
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
          </>
        ) : null}

        {viewMode === 'favorites' && missingFavoriteIds.length > 0 ? (
          <View style={styles.missingBox}>
            {missingFavoriteIds.map(id => (
              <Text key={id} style={styles.missingText}>
                ID {id}: Ресурс зараз недоступний
              </Text>
            ))}
          </View>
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
          extraData={saved.favorites}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ResourceCard
              resource={item}
              isFavorite={Boolean(saved.favorites[item.id])}
              onToggle={() => void toggleFavorite(item.id)}
              onOpen={() => setSelectedId(item.id)}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {viewMode === 'favorites'
                ? 'Обране порожнє. Натисніть «Додати в обране» на картці в каталозі.'
                : hasLoaded && resources.length === 0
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
    marginBottom: 12,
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
  tabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  tabButton: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#0F4C81',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  tabTextActive: {
    color: '#FFFFFF',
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
    alignItems: 'center',
  },
  refreshButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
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
  missingBox: {
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  missingText: {
    fontSize: 14,
    color: '#92400E',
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
