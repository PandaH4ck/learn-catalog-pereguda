import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { validateNote } from '../lib/note';
import type { Resource } from '../types';

type ResourceDetailsProps = {
  resource: Resource;
  savedNote: string;
  saving?: boolean;
  onSave: (text: string) => Promise<void>;
  onDelete: () => Promise<void>;
  onBack: () => void;
};

export default function ResourceDetails(props: ResourceDetailsProps) {
  const [draft, setDraft] = useState(props.savedNote);
  const [message, setMessage] = useState('');

  async function handleSave() {
    let cleaned: string;
    try {
      cleaned = validateNote(draft);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Некоректна примітка.');
      return;
    }
    try {
      await props.onSave(cleaned);
      setDraft(cleaned);
      setMessage('Збережено на пристрої.');
    } catch {
      setMessage('Не вдалося зберегти примітку. Спробуйте ще раз.');
    }
  }

  async function handleDelete() {
    try {
      await props.onDelete();
      setDraft('');
      setMessage('Примітку видалено.');
    } catch {
      setMessage('Не вдалося видалити примітку.');
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable
        onPress={props.onBack}
        style={styles.backButton}
        accessibilityRole="button"
      >
        <Text style={styles.backButtonText}>До каталогу</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.title}>{props.resource.title}</Text>
        <Text style={styles.meta}>
          ID: {props.resource.id} · {props.resource.minutes} хв
        </Text>
      </View>

      <Text style={styles.label}>Власна примітка (1–120 символів)</Text>
      <TextInput
        value={draft}
        onChangeText={text => {
          setDraft(text);
          setMessage('');
        }}
        editable={!props.saving}
        multiline
        accessibilityLabel="Власна примітка"
        placeholder="Додайте короткий конспект або нагадування..."
        style={styles.input}
      />

      <Pressable
        onPress={handleSave}
        disabled={props.saving}
        style={[styles.saveButton, props.saving && styles.disabledButton]}
        accessibilityRole="button"
      >
        <Text style={styles.saveButtonText}>Зберегти примітку</Text>
      </Pressable>

      {props.savedNote ? (
        <Pressable
          onPress={handleDelete}
          disabled={props.saving}
          style={[styles.deleteButton, props.saving && styles.disabledButton]}
          accessibilityRole="button"
        >
          <Text style={styles.deleteButtonText}>Видалити примітку</Text>
        </Pressable>
      ) : null}

      {message ? (
        <Text style={styles.message} accessibilityLiveRegion="polite">
          {message}
        </Text>
      ) : null}

      <View style={styles.savedBox}>
        <Text style={styles.savedLabel}>Збережена примітка:</Text>
        <Text testID="saved-note" style={styles.savedText}>
          {props.savedNote || 'Ще немає примітки'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 32,
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    minHeight: 44,
    justifyContent: 'center',
    marginBottom: 16,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  meta: {
    fontSize: 16,
    color: '#475569',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    fontSize: 16,
    color: '#0F172A',
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: '#0F4C81',
    padding: 12,
    minHeight: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    minHeight: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  deleteButtonText: {
    color: '#991B1B',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  message: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '600',
    color: '#0D9488',
  },
  savedBox: {
    marginTop: 18,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  savedLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 4,
  },
  savedText: {
    fontSize: 16,
    color: '#0F172A',
  },
});
