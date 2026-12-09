import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Resource } from '../types';

type ResourceCardProps = {
  resource: Resource;
  isFavorite: boolean;
  onToggle: () => void;
  onOpen: () => void;
};

export default function ResourceCard(props: ResourceCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{props.resource.title}</Text>
      <Text style={styles.meta}>
        ID: {props.resource.id} · {props.resource.minutes} хв
      </Text>
      <Text style={props.isFavorite ? styles.statusActive : styles.statusIdle}>
        {props.isFavorite ? 'В обраному' : 'Не в обраному'}
      </Text>
      <View style={styles.actions}>
        <Pressable
          onPress={props.onToggle}
          style={styles.button}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>
            {props.isFavorite ? 'Прибрати з обраного' : 'Додати в обране'}
          </Text>
        </Pressable>
        <Pressable
          onPress={props.onOpen}
          style={styles.secondaryButton}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryButtonText}>Відкрити деталі</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
  },
  meta: {
    fontSize: 16,
    color: '#475569',
  },
  statusIdle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 8,
  },
  statusActive: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0D9488',
    marginTop: 8,
  },
  actions: {
    marginTop: 12,
    gap: 8,
  },
  button: {
    backgroundColor: '#0F4C81',
    padding: 12,
    minHeight: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#E2E8F0',
    padding: 12,
    minHeight: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '600',
  },
});
