import { defineStore } from 'pinia';
import { DEFAULT_EXERCISES, MUSCLE_GROUPS } from '../data/defaultExercises';

const STORAGE_KEY = 'mintfit_workout_data_v1';
const HISTORY_STORAGE_KEY = 'mintfit_history_data_v1';

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const useWorkoutStore = defineStore('workout', {
  state: () => {
    // 尝试从 localStorage 读取已有数据
    const saved = localStorage.getItem(STORAGE_KEY);
    const todayStr = getTodayString();

    let initialExercises = [];
    let savedDate = todayStr;

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        initialExercises = parsed.exercises || [];
        savedDate = parsed.date || todayStr;
      } catch (e) {
        console.error('Failed to parse saved workouts:', e);
      }
    }

    // 如果是首次打开或者没有预置数据，则初始化
    if (!initialExercises || initialExercises.length === 0) {
      initialExercises = DEFAULT_EXERCISES.map((item, index) => ({
        ...item,
        // 默认挑选几个经典动作为今日预选体验
        selectedToday: index === 0 || index === 7 || index === 13,
        plannedSets: item.suggestedSets || 4,
        completedSets: 0,
        weight: item.suggestedWeight || 0,
        notes: item.notes || '',
        updatedAt: new Date().toISOString(),
      }));
    } else {
      // 保证新增的预置动作也能合并进库
      const existingIds = new Set(initialExercises.map(e => e.id));
      DEFAULT_EXERCISES.forEach(item => {
        if (!existingIds.has(item.id)) {
          initialExercises.push({
            ...item,
            selectedToday: false,
            plannedSets: item.suggestedSets || 4,
            completedSets: 0,
            weight: item.suggestedWeight || 0,
            notes: item.notes || '',
            updatedAt: new Date().toISOString(),
          });
        }
      });
    }

    return {
      currentDate: savedDate,
      muscleGroups: MUSCLE_GROUPS,
      exercises: initialExercises,
      todayCompletedCelebrated: false,
    };
  },

  getters: {
    // 今日勾选的所有训练动作
    todayExercises: (state) => {
      return state.exercises.filter((ex) => ex.selectedToday);
    },

    // 今日勾选的动作按部位分组
    todayExercisesByGroup: (state) => {
      const selected = state.exercises.filter((ex) => ex.selectedToday);
      const groups = {};
      state.muscleGroups.forEach((g) => {
        groups[g.key] = {
          ...g,
          list: selected.filter((ex) => ex.category === g.key),
        };
      });
      return groups;
    },

    // 某个部位的所有动作（预置 + 自定义）
    exercisesByCategory: (state) => {
      return (categoryKey) => {
        return state.exercises.filter((ex) => ex.category === categoryKey);
      };
    },

    // 今日总计划组数
    totalPlannedSets: (state) => {
      return state.exercises
        .filter((ex) => ex.selectedToday)
        .reduce((sum, ex) => sum + (Number(ex.plannedSets) || 0), 0);
    },

    // 今日已完成总组数
    totalCompletedSets: (state) => {
      return state.exercises
        .filter((ex) => ex.selectedToday)
        .reduce((sum, ex) => sum + (Number(ex.completedSets) || 0), 0);
    },

    // 今日总训练负荷容量 (Total Volume = 已完成组数 * 单组重量)
    totalVolumeTonnage: (state) => {
      return state.exercises
        .filter((ex) => ex.selectedToday)
        .reduce((sum, ex) => {
          const sets = Number(ex.completedSets) || 0;
          const weight = Number(ex.weight) || 0;
          return sum + sets * weight * 10; // 假定平均每组10次估算单组总重量
        }, 0);
    },

    // 今日完成百分比 (0-100)
    completionRate: (state) => {
      const planned = state.exercises
        .filter((ex) => ex.selectedToday)
        .reduce((sum, ex) => sum + (Number(ex.plannedSets) || 0), 0);
      if (planned === 0) return 0;
      const completed = state.exercises
        .filter((ex) => ex.selectedToday)
        .reduce((sum, ex) => sum + (Number(ex.completedSets) || 0), 0);
      return Math.min(100, Math.round((completed / planned) * 100));
    },

    // 生成纯净的分享 JSON 对象
    shareableJsonObject: (state) => {
      const selected = state.exercises.filter((ex) => ex.selectedToday);
      const groupsData = {};

      state.muscleGroups.forEach((g) => {
        const list = selected.filter((ex) => ex.category === g.key);
        if (list.length > 0) {
          groupsData[g.name] = list.map((item) => ({
            actionName: item.name,
            plannedSets: item.plannedSets,
            completedSets: item.completedSets,
            weightKg: item.weight,
            isFinished: item.completedSets >= item.plannedSets,
            notes: item.notes || '无心得备注',
          }));
        }
      });

      const planned = selected.reduce((sum, ex) => sum + (Number(ex.plannedSets) || 0), 0);
      const completed = selected.reduce((sum, ex) => sum + (Number(ex.completedSets) || 0), 0);

      return {
        appName: 'MintFit 健身记录仪',
        date: state.currentDate,
        summary: {
          totalActions: selected.length,
          totalPlannedSets: planned,
          totalCompletedSets: completed,
          completionRate: planned > 0 ? `${Math.min(100, Math.round((completed / planned) * 100))}%` : '0%',
          estimatedVolumeTonnageKg: state.exercises
            .filter((ex) => ex.selectedToday)
            .reduce((sum, ex) => sum + (Number(ex.completedSets) || 0) * (Number(ex.weight) || 0) * 10, 0),
          status: completed >= planned && planned > 0 ? '🏆 完美打卡达成' : '💪 训练进行中',
        },
        bodyPartWorkouts: groupsData,
        exportedAt: new Date().toLocaleString(),
      };
    },
  },

  actions: {
    // 保存到 localStorage
    saveToStorage() {
      try {
        const payload = {
          date: this.currentDate,
          exercises: this.exercises,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (e) {
        console.error('Storage save error:', e);
      }
    },

    // 勾选/取消勾选今日动作
    toggleTodaySelection(exerciseId, isSelected) {
      const target = this.exercises.find((ex) => ex.id === exerciseId);
      if (target) {
        target.selectedToday = typeof isSelected === 'boolean' ? isSelected : !target.selectedToday;
        target.updatedAt = new Date().toISOString();
        this.saveToStorage();
      }
    },

    // 快捷增减已练组数 (+1 / -1)
    stepCompletedSets(exerciseId, delta) {
      const target = this.exercises.find((ex) => ex.id === exerciseId);
      if (target) {
        const current = Number(target.completedSets) || 0;
        const nextVal = Math.max(0, current + delta);
        target.completedSets = nextVal;
        target.updatedAt = new Date().toISOString();
        this.saveToStorage();
      }
    },

    // 更新动作的具体配置 (计划组数、已练组数、重量、心得)
    updateExercise(exerciseId, partialData) {
      const target = this.exercises.find((ex) => ex.id === exerciseId);
      if (target) {
        Object.assign(target, partialData);
        target.updatedAt = new Date().toISOString();
        this.saveToStorage();
      }
    },

    // 新增自定义动作到某个部位
    addCustomExercise({ name, category, weight = 0, plannedSets = 4, notes = '', selectForToday = true }) {
      const newExercise = {
        id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        name: name.trim(),
        category,
        isCustom: true,
        selectedToday: selectForToday,
        plannedSets: Number(plannedSets) || 4,
        completedSets: 0,
        weight: Number(weight) || 0,
        notes: notes.trim(),
        updatedAt: new Date().toISOString(),
      };

      this.exercises.unshift(newExercise);
      this.saveToStorage();
      return newExercise;
    },

    // 删除自定义动作
    deleteCustomExercise(exerciseId) {
      const index = this.exercises.findIndex((ex) => ex.id === exerciseId);
      if (index !== -1 && this.exercises[index].isCustom) {
        this.exercises.splice(index, 1);
        this.saveToStorage();
      }
    },

    // 一键重置今日所有勾选动作的已练组数 (开始全新一天)
    resetTodayProgress() {
      this.exercises.forEach((ex) => {
        ex.completedSets = 0;
      });
      this.todayCompletedCelebrated = false;
      this.saveToStorage();
    },

    // 一键清空今日已选动作
    clearTodaySelections() {
      this.exercises.forEach((ex) => {
        ex.selectedToday = false;
        ex.completedSets = 0;
      });
      this.saveToStorage();
    },

    // 导入外部 JSON 数据
    importFromJson(jsonString) {
      try {
        const parsed = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString;
        if (!parsed || typeof parsed !== 'object') throw new Error('无效的 JSON 格式');

        // 如果是导出的标准结构
        if (parsed.bodyPartWorkouts) {
          const partMap = {
            '胸部': 'chest',
            '肩部': 'shoulder',
            '背部': 'back',
            '腿部': 'leg',
            '腹部': 'abs',
          };

          // 先将所有重置为未选中
          this.exercises.forEach((ex) => (ex.selectedToday = false));

          for (const [partName, actionList] of Object.entries(parsed.bodyPartWorkouts)) {
            const categoryKey = partMap[partName] || 'chest';
            if (Array.isArray(actionList)) {
              actionList.forEach((act) => {
                // 查找同名动作
                let match = this.exercises.find(
                  (e) => e.name === act.actionName && e.category === categoryKey
                );
                if (match) {
                  match.selectedToday = true;
                  match.plannedSets = Number(act.plannedSets) || 4;
                  match.completedSets = Number(act.completedSets) || 0;
                  match.weight = Number(act.weightKg) || 0;
                  match.notes = act.notes || '';
                } else {
                  // 新增自定义动作
                  this.addCustomExercise({
                    name: act.actionName,
                    category: categoryKey,
                    plannedSets: act.plannedSets,
                    weight: act.weightKg,
                    notes: act.notes,
                    selectForToday: true,
                  });
                }
              });
            }
          }
          this.saveToStorage();
          return { success: true, message: '训练数据导入成功！' };
        }
        return { success: false, message: 'JSON 缺少必需的 bodyPartWorkouts 训练字段' };
      } catch (e) {
        return { success: false, message: `导入解析失败: ${e.message}` };
      }
    },
  },
});
