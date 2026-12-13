// A read-only manifest audit. No Firebase writes or recovery of immutable history.
export function restorePreflight(documents,{validPath,protectedRow,section,enabled}){
 if(!Array.isArray(documents))throw Error('Backup documents must be an array.');const paths=new Set(),counts={personal:0,unit:0,shared:0,protected:0,unselected:0};
 for(const row of documents){if(!row||typeof row.path!=='string'||!validPath(row.path)||!row.data||typeof row.data!=='object'||Array.isArray(row.data))throw Error('Invalid document path or data object.');if(paths.has(row.path))throw Error('Duplicate document paths in backup.');paths.add(row.path);if(protectedRow(row)){counts.protected++;continue;}if(!enabled(row)){counts.unselected++;continue;}const part=section(row);if(!['personal','unit','shared'].includes(part))throw Error('Unknown restore section.');counts[part]++;}
 return {...counts,total:documents.length,eligible:counts.personal+counts.unit+counts.shared};
}
