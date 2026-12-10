import React, { useCallback, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  FlatList,
} from 'react-native';
import {
  Jogador,
  PartidaRealizada,
  RodadaCompleta,
  UsuarioSessao,
} from '../types';

type PartidaComDetalhes = PartidaRealizada & {
  timeCasaNome: string;
  timeVisitanteNome: string;
  timeEsperaNome: string;
  vencedorNome: string;
  totalGols: number;
  totalEventos: number;
};

interface HistoricoTabProps {
  partidasHistorico: PartidaRealizada[];
  rodadasHistorico: RodadaCompleta[];
  players: Jogador[];
  ehAdmin: boolean;
  usuarioLogado: UsuarioSessao | null;
}

function HistoricoTab({ partidasHistorico, rodadasHistorico, players, ehAdmin, usuarioLogado }: HistoricoTabProps) {
  const [abaHistorico, setAbaHistorico] = useState<'partidas' | 'rodadas'>('partidas');

  const alertSimples = useCallback((titulo: string, mensagem: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${mensagem}`);
    } else {
      Alert.alert(titulo, mensagem);
    }
  }, []);

  const jogadorNome = useCallback((id: string) => {
    const j = players.find((p) => p.id === id);
    return j ? j.nome : 'Desconhecido';
  }, [players]);

  const partidasComDetalhes = useMemo(() => {
    return partidasHistorico.map((p) => {
      const vencedorNome = p.golsCasa > p.golsVisitante
        ? p.timeCasa.nome
        : p.golsVisitante > p.golsCasa
          ? p.timeVisitante.nome
          : 'Empate';
      return {
        ...p,
        timeCasaNome: p.timeCasa.nome,
        timeVisitanteNome: p.timeVisitante.nome,
        timeEsperaNome: p.timeEspera.nome,
        vencedorNome,
        totalGols: p.golsCasa + p.golsVisitante,
        totalEventos: p.eventos.length,
      } as PartidaComDetalhes;
    });
  }, [partidasHistorico]);

  const renderPartidaItem = useCallback(({ item }: { item: PartidaComDetalhes }) => {
    const p = item;
    return (
      <View style={styles.itemPartida}>
        <View style={styles.itemPartidaInfo}>
          <Text style={styles.itemPartidaData}>
            {new Date(p.data).toLocaleDateString('pt-BR')} • {new Date(p.data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </Text>
          <Text style={styles.itemPartidaPlacar}>
            {p.timeCasaNome} {p.golsCasa} x {p.golsVisitante} {p.timeVisitanteNome}
          </Text>
          <Text style={styles.itemPartidaVencedor}>
            🏆 Vencedor: {p.vencedorNome}
          </Text>
          <Text style={styles.itemPartidaEventos}>
            ⚽ {p.totalEventos} evento(s) • {p.totalGols} gol(ais) total
          </Text>
        </View>
        <View style={styles.itemPartidaTimes}>
          <Text style={styles.itemPartidaTimeNome}>{p.timeCasaNome}</Text>
          <Text style={styles.itemPartidaTimeNome}>{p.timeVisitanteNome}</Text>
          <Text style={styles.itemPartidaTimeNome}>{p.timeEsperaNome}</Text>
        </View>
      </View>
    );
  }, []);

  const renderRodadaItem = useCallback(({ item }: { item: RodadaCompleta }) => {
    const r = item;
    return (
      <View style={styles.itemRodada}>
        <Text style={styles.itemRodadaData}>
          {new Date(r.data).toLocaleDateString('pt-BR')}
        </Text>
        <Text style={styles.itemRodadaInfo}>
          👥 {r.jogadoresConfirmados.length} confirmado(s) • ⚽ {r.partidas.length} partida(s)
        </Text>
        {r.filaEspera.length > 0 && (
          <Text style={styles.itemRodadaFila}>
            ⏳ {r.filaEspera.length} na fila de espera
          </Text>
        )}
        {r.desfalques.length > 0 && (
          <Text style={styles.itemRodadaDesfalque}>
            🚫 {r.desfalques.length} desfalque(s)
          </Text>
        )}
      </View>
    );
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.titulo}>📜 Histórico da Pelada</Text>
        <Text style={styles.subtitulo}>Partidas e rodadas realizadas</Text>
      </View>

      <View style={styles.abasHistorico}>
        <TouchableOpacity
          style={[styles.abaBtn, abaHistorico === 'partidas' && styles.abaBtnAtiva]}
          onPress={() => setAbaHistorico('partidas')}
        >
          <Text style={[styles.abaTxt, abaHistorico === 'partidas' && styles.abaTxtAtiva]}>
            ⚽ Partidas ({partidasHistorico.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.abaBtn, abaHistorico === 'rodadas' && styles.abaBtnAtiva]}
          onPress={() => setAbaHistorico('rodadas')}
        >
          <Text style={[styles.abaTxt, abaHistorico === 'rodadas' && styles.abaTxtAtiva]}>
            📅 Rodadas ({rodadasHistorico.length})
          </Text>
        </TouchableOpacity>
      </View>

      {abaHistorico === 'partidas' ? (
        <>
          {partidasComDetalhes.length === 0 ? (
            <View style={styles.vazio}>
              <Text style={styles.vazioTxt}>Nenhuma partida registrada ainda.</Text>
              <Text style={styles.vazioSubTxt}>As partidas aparecem aqui após serem finalizadas na aba "Jogos da Rodada".</Text>
            </View>
          ) : (
            <FlatList
              data={partidasComDetalhes}
              renderItem={renderPartidaItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          )}
        </>
      ) : (
        <>
          {rodadasHistorico.length === 0 ? (
            <View style={styles.vazio}>
              <Text style={styles.vazioTxt}>Nenhuma rodada registrada ainda.</Text>
              <Text style={styles.vazioSubTxt}>As rodadas aparecem aqui após serem salvas no ranking.</Text>
            </View>
          ) : (
            <FlatList
              data={rodadasHistorico}
              renderItem={renderRodadaItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#031a0e',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  titulo: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  subtitulo: {
    color: '#a7f3d0',
    fontSize: 14,
  },
  abasHistorico: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  abaBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#062615',
    borderWidth: 1,
    borderColor: '#0f4829',
    alignItems: 'center',
  },
  abaBtnAtiva: {
    backgroundColor: '#10b981',
    borderColor: '#34d399',
  },
  abaTxt: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  abaTxtAtiva: {
    color: '#022c22',
    fontWeight: '900',
  },
  itemPartida: {
    backgroundColor: '#062817',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#0f4829',
    marginBottom: 12,
  },
  itemPartidaInfo: {
    marginBottom: 10,
  },
  itemPartidaData: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  itemPartidaPlacar: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 4,
  },
  itemPartidaVencedor: {
    color: '#fbbf24',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },
  itemPartidaEventos: {
    color: '#94a3b8',
    fontSize: 11,
  },
  itemPartidaTimes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemPartidaTimeNome: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
  },
  itemRodada: {
    backgroundColor: '#062817',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#0f4829',
    marginBottom: 12,
  },
  itemRodadaData: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 4,
  },
  itemRodadaInfo: {
    color: '#cbd5e1',
    fontSize: 13,
    marginBottom: 4,
  },
  itemRodadaFila: {
    color: '#f59e0b',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  itemRodadaDesfalque: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '700',
  },
  vazio: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  vazioTxt: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  vazioSubTxt: {
    color: '#64748b',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default React.memo(HistoricoTab);
