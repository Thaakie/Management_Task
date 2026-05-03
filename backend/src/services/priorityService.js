function getDeadlineScore(daysUntilDeadline) {
  if (daysUntilDeadline <= 0) {
    return 55;
  }

  if (daysUntilDeadline <= 1) {
    return 45;
  }

  if (daysUntilDeadline <= 3) {
    return 35;
  }

  if (daysUntilDeadline <= 7) {
    return 25;
  }

  if (daysUntilDeadline <= 14) {
    return 15;
  }

  return 5;
}

function getDurationScore(duration) {
  if (duration >= 8) {
    return 20;
  }

  if (duration >= 5) {
    return 15;
  }

  if (duration >= 3) {
    return 10;
  }

  return 5;
}

function getPriorityLabel(score) {
  if (score >= 75) {
    return "High";
  }

  if (score >= 45) {
    return "Medium";
  }

  return "Low";
}

function calculateTaskPriority(task) {
  const now = new Date();
  const deadline = new Date(task.deadline);
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const rawDays = (deadline - now) / millisecondsPerDay;
  const daysUntilDeadline = Math.ceil(rawDays);

  const deadlineScore = getDeadlineScore(daysUntilDeadline);
  const difficultyScore = Number(task.difficulty) * 8;
  const durationScore = getDurationScore(Number(task.duration));
  const score = deadlineScore + difficultyScore + durationScore;

  return {
    score,
    label: getPriorityLabel(score)
  };
}

module.exports = {
  calculateTaskPriority
};
