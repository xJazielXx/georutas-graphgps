const { getDb } = require('../database/db');

const ExecutionModel = {
  getAll() {
    return getDb().prepare('SELECT * FROM executions ORDER BY id DESC LIMIT 50').all();
  },
  insert(exec) {
    return getDb().prepare(
      `INSERT INTO executions (algorithm, origin_id, destination_id, total_cost, nodes_visited, exec_time_ms, result_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      exec.algorithm, exec.originId || null, exec.destinationId || null,
      exec.totalCost, exec.nodesVisited, exec.execTimeMs,
      JSON.stringify(exec.result)
    );
  },
};

module.exports = ExecutionModel;
