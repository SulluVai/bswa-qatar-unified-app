// Three-way comparison with a common acknowledged baseline. Never merge silently.
export function syncDecision(base,local,remote){
 if(typeof base!=='string'||typeof local!=='string'||typeof remote!=='string')throw Error('Manual pairing required.');
 if(local===remote)return 'same';
 if(remote===base)return 'push';
 if(local===base)return 'pull';
 return 'conflict';
}
