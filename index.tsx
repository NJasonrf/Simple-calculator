import { useState } from "react";
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const buttons = [
  ["C", "+/-", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["sin", "cos", "√", "="],
  ["0", ".", "tan", "log"],
];

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [memory, setMemory] = useState(0);
  const [showHistory, setShowHistory] = useState(false);

  const handleButton = (btn: string) => {
    if (btn === "C") {
      setDisplay("0");
      setExpression("");
      setWaitingForOperand(false);
    } else if (btn === "+/-") {
      setDisplay((parseFloat(display) * -1).toString());
    } else if (btn === "%") {
      setDisplay((parseFloat(display) / 100).toString());
    } else if (btn === "√") {
      const result = Math.sqrt(parseFloat(display)).toString();
      setHistory((h) => [`√${display} = ${result}`, ...h.slice(0, 49)]);
      setDisplay(result);
      setExpression("");
    } else if (btn === "sin") {
      const result = Math.sin((parseFloat(display) * Math.PI) / 180).toFixed(6);
      setHistory((h) => [`sin(${display}°) = ${result}`, ...h.slice(0, 49)]);
      setDisplay(result);
      setExpression("");
    } else if (btn === "cos") {
      const result = Math.cos((parseFloat(display) * Math.PI) / 180).toFixed(6);
      setHistory((h) => [`cos(${display}°) = ${result}`, ...h.slice(0, 49)]);
      setDisplay(result);
      setExpression("");
    } else if (btn === "tan") {
      const result = Math.tan((parseFloat(display) * Math.PI) / 180).toFixed(6);
      setHistory((h) => [`tan(${display}°) = ${result}`, ...h.slice(0, 49)]);
      setDisplay(result);
      setExpression("");
    } else if (btn === "log") {
      const result = Math.log10(parseFloat(display)).toFixed(6);
      setHistory((h) => [`log(${display}) = ${result}`, ...h.slice(0, 49)]);
      setDisplay(result);
      setExpression("");
    } else if (["÷", "×", "−", "+"].includes(btn)) {
      setExpression(display + " " + btn + " ");
      setWaitingForOperand(true);
    } else if (btn === "=") {
      if (!expression) return;
      const expr = expression + display;
      const normalized = expr
        .replace("÷", "/")
        .replace("×", "*")
        .replace("−", "-");
      try {
        const result = Function(
          '"use strict"; return (' + normalized + ")",
        )().toString();
        setHistory((h) => [`${expr} = ${result}`, ...h.slice(0, 49)]);
        setDisplay(result);
        setExpression("");
        setWaitingForOperand(false);
      } catch {
        setDisplay("Error");
      }
    } else if (btn === ".") {
      if (!display.includes(".")) setDisplay(display + ".");
    } else {
      if (waitingForOperand) {
        setDisplay(btn);
        setWaitingForOperand(false);
      } else {
        setDisplay(display === "0" ? btn : display + btn);
      }
    }
  };

  const isOperator = (btn: string) => ["÷", "×", "−", "+", "="].includes(btn);
  const isScientific = (btn: string) =>
    ["sin", "cos", "tan", "log", "√"].includes(btn);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* History Modal */}
        <Modal visible={showHistory} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>History</Text>
                <TouchableOpacity onPress={() => setShowHistory(false)}>
                  <Text style={styles.modalClose}>✕ Close</Text>
                </TouchableOpacity>
              </View>
              <ScrollView>
                {history.length === 0 ? (
                  <Text style={styles.historyEmpty}>No history yet</Text>
                ) : (
                  history.map((h, i) => (
                    <Text key={i} style={styles.historyItem}>
                      {h}
                    </Text>
                  ))
                )}
              </ScrollView>
              <TouchableOpacity
                onPress={() => setHistory([])}
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>Clear History</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Calculator</Text>
          <TouchableOpacity onPress={() => setShowHistory(true)}>
            <Text style={styles.historyToggle}>History</Text>
          </TouchableOpacity>
        </View>

        {/* Memory Row */}
        <View style={styles.memoryRow}>
          <TouchableOpacity
            onPress={() => setMemory(parseFloat(display))}
            style={styles.memBtn}
          >
            <Text style={styles.memText}>M+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDisplay(memory.toString())}
            style={styles.memBtn}
          >
            <Text style={styles.memText}>MR</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setMemory(0)} style={styles.memBtn}>
            <Text style={styles.memText}>MC</Text>
          </TouchableOpacity>
          <Text style={styles.memValue}>M: {memory}</Text>
        </View>

        {/* Display */}
        <View style={styles.displayBox}>
          <Text style={styles.expression}>{expression}</Text>
          <Text style={styles.display} numberOfLines={1} adjustsFontSizeToFit>
            {display}
          </Text>
        </View>

        {/* Buttons */}
        {buttons.map((row, i) => (
          <View key={i} style={styles.row}>
            {row.map((btn) => (
              <TouchableOpacity
                key={btn}
                style={[
                  styles.btn,
                  isOperator(btn) && styles.operatorBtn,
                  isScientific(btn) && styles.scientificBtn,
                  btn === "C" && styles.redBtn,
                ]}
                onPress={() => handleButton(btn)}
              >
                <Text
                  style={[
                    styles.btnText,
                    isScientific(btn) && styles.scientificText,
                  ]}
                >
                  {btn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#1a1a2e" },
  container: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 50,
    paddingBottom: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  title: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  historyToggle: { color: "#0FB9B1", fontSize: 15, fontWeight: "600" },
  memoryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 8,
  },
  memBtn: {
    backgroundColor: "#16213e",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  memText: { color: "#0FB9B1", fontWeight: "bold", fontSize: 13 },
  memValue: { color: "#888", fontSize: 12 },
  displayBox: {
    backgroundColor: "#16213e",
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    alignItems: "flex-end",
  },
  expression: { color: "#888", fontSize: 14, marginBottom: 2 },
  display: { color: "#fff", fontSize: 44, fontWeight: "200" },
  row: { flexDirection: "row", gap: 8, marginBottom: 8 },
  btn: {
    flex: 1,
    backgroundColor: "#16213e",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  operatorBtn: { backgroundColor: "#0FB9B1" },
  scientificBtn: { backgroundColor: "#0f3460" },
  redBtn: { backgroundColor: "#e94560" },
  btnText: { color: "#fff", fontSize: 18, fontWeight: "600" },
  scientificText: { fontSize: 15 },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalBox: {
    backgroundColor: "#16213e",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  modalClose: { color: "#0FB9B1", fontSize: 15 },
  historyEmpty: { color: "#888", textAlign: "center", marginTop: 20 },
  historyItem: {
    color: "#ccc",
    fontSize: 15,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1a2e",
  },
  clearBtn: {
    marginTop: 16,
    backgroundColor: "#e94560",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  clearBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});
