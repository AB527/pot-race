// app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import * as StellarSdk from '@stellar/stellar-sdk';
import { 
  isAllowed, 
  setAllowed, 
  getAddress,
  signTransaction 
} from '@stellar/freighter-api';

// Configuration
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTARCT_ID;
const TOKEN_CONTRACT = process.env.NEXT_PUBLIC_CONTARCT_ID;
const NETWORK_PASSPHRASE = StellarSdk.Networks.TESTNET;
const RPC_URL = 'https://soroban-testnet.stellar.org';

const server = new StellarSdk.rpc.Server(RPC_URL);

export default function PotRacePage() {
  const [connected, setConnected] = useState(false);
  const [publicKey, setPublicKey] = useState('');
  const [entries, setEntries] = useState('0');
  const [pot, setPot] = useState('0');
  const [lastPerson, setLastPerson] = useState('');
  const [amount, setAmount] = useState('10');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    checkConnection();
    fetchContractData();
  }, []);

  const checkConnection = async () => {
    try {
      const allowed = await isAllowed();
      if (allowed) {
        const userInfo = await getAddress();
        setPublicKey(userInfo.address);
        setConnected(true);
      }
    } catch (err) {
      console.error('Connection check failed:', err);
    }
  };

  const connectWallet = async () => {
    try {
      await setAllowed();
      const userInfo = await getAddress();
      setPublicKey(userInfo.address);
      setConnected(true);
      setStatus('Wallet connected successfully!');
    } catch (err) {
      setStatus('Failed to connect wallet');
      console.error(err);
    }
  };

  const fetchContractData = async () => {
    try {
      const contract = new StellarSdk.Contract(CONTRACT_ADDRESS);

      // Fetch entries
      const entriesOp = contract.call('entries');
      const entriesTx = new StellarSdk.TransactionBuilder(
        new StellarSdk.Account(StellarSdk.Keypair.random().publicKey(), '0'),
        { fee: '100', networkPassphrase: NETWORK_PASSPHRASE }
      )
        .addOperation(entriesOp)
        .setTimeout(30)
        .build();
      
      const entriesResult = await server.simulateTransaction(entriesTx);
      if (entriesResult.result) {
        const entriesValue = StellarSdk.scValToNative(entriesResult.result.retval);
        setEntries(entriesValue.toString());
      }

      // Fetch pot
      const potOp = contract.call('pot');
      const potTx = new StellarSdk.TransactionBuilder(
        new StellarSdk.Account(StellarSdk.Keypair.random().publicKey(), '0'),
        { fee: '100', networkPassphrase: NETWORK_PASSPHRASE }
      )
        .addOperation(potOp)
        .setTimeout(30)
        .build();
      
      const potResult = await server.simulateTransaction(potTx);
      if (potResult.result) {
        const potValue = StellarSdk.scValToNative(potResult.result.retval);
        setPot((Number(potValue) / 1e7).toFixed(2)); // Assuming 7 decimals
      }

      // Fetch last person
      const lastOp = contract.call('last_person');
      const lastTx = new StellarSdk.TransactionBuilder(
        new StellarSdk.Account(StellarSdk.Keypair.random().publicKey(), '0'),
        { fee: '100', networkPassphrase: NETWORK_PASSPHRASE }
      )
        .addOperation(lastOp)
        .setTimeout(30)
        .build();
      
      const lastResult = await server.simulateTransaction(lastTx);
      if (lastResult.result) {
        const lastValue = StellarSdk.scValToNative(lastResult.result.retval);
        if (lastValue) {
          setLastPerson(lastValue);
        }
      }
    } catch (err) {
      console.error('Failed to fetch contract data:', err);
    }
  };

  const enterRace = async () => {
    if (!connected || !publicKey) {
      setStatus('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setStatus('Preparing transaction...');

    try {
      const amountStroops = Math.floor(Number(amount) * 1e7);
      
      // Get account
      const account = await server.getAccount(publicKey);
      
      // Build transaction
      const contract = new StellarSdk.Contract(CONTRACT_ADDRESS);
      const enterOp = contract.call(
        'enter',
        StellarSdk.nativeToScVal(publicKey, { type: 'address' }),
        StellarSdk.nativeToScVal(amountStroops, { type: 'i128' })
      );

      let transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: NETWORK_PASSPHRASE,
      })
        .addOperation(enterOp)
        .setTimeout(30)
        .build();

      // Simulate transaction
      setStatus('Simulating transaction...');
      const simulated = await server.simulateTransaction(transaction);
      
      if (StellarSdk.rpc.Api.isSimulationSuccess(simulated)) {
        transaction = StellarSdk.rpc.assembleTransaction(
          transaction,
          simulated
        ).build();

        // Sign with Freighter
        setStatus('Please sign the transaction in Freighter...');
        const signedXdr = await signTransaction(transaction.toXDR(), {
          network: 'TESTNET',
          networkPassphrase: NETWORK_PASSPHRASE,
        });

        const signedTx = StellarSdk.TransactionBuilder.fromXDR(
          signedXdr,
          NETWORK_PASSPHRASE
        );

        // Submit transaction
        setStatus('Submitting transaction...');
        const result = await server.sendTransaction(signedTx);

        if (result.status === 'PENDING') {
          let txResponse = await server.getTransaction(result.hash);
          
          while (txResponse.status === 'NOT_FOUND') {
            await new Promise(resolve => setTimeout(resolve, 1000));
            txResponse = await server.getTransaction(result.hash);
          }

          if (txResponse.status === 'SUCCESS') {
            setStatus('Successfully entered the race! 🎉');
            await fetchContractData();
          } else {
            setStatus('Transaction failed');
          }
        }
      } else {
        setStatus('Transaction simulation failed');
        console.error('Simulation error:', simulated);
      }
    } catch (err: any) {
      setStatus(`Error: ${err.message || 'Transaction failed'}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const progress = Math.min((Number(entries) / 1000) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-pink-500">
            🏆 Pot Race
          </h1>
          <p className="text-xl text-gray-300">
            Be the 1000th entry to win the entire pot!
          </p>
        </div>

        {/* Wallet Connection */}
        <div className="mb-8 flex justify-center">
          {!connected ? (
            <button
              onClick={connectWallet}
              className="bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg transform hover:scale-105"
            >
              Connect Freighter Wallet
            </button>
          ) : (
            <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-lg border border-white/20">
              <span className="text-sm text-gray-300">Connected: </span>
              <span className="font-mono text-sm">
                {publicKey.slice(0, 6)}...{publicKey.slice(-6)}
              </span>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
            <div className="text-sm text-gray-300 mb-2">Current Entries</div>
            <div className="text-4xl font-bold text-yellow-400">{entries}</div>
            <div className="text-xs text-gray-400 mt-1">/ 1000 needed</div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
            <div className="text-sm text-gray-300 mb-2">Prize Pot</div>
            <div className="text-4xl font-bold text-green-400">{pot}</div>
            <div className="text-xs text-gray-400 mt-1">tokens</div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
            <div className="text-sm text-gray-300 mb-2">Last Entry</div>
            <div className="text-sm font-mono text-blue-300 break-all">
              {lastPerson ? `${lastPerson.slice(0, 8)}...` : 'None yet'}
            </div>
            <div className="text-xs text-gray-400 mt-1">Leading the race!</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8 bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold">Progress to Winner</span>
            <span className="text-sm font-bold text-yellow-400">{progress.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-xs text-gray-400 mt-2 text-center">
            {1000 - Number(entries)} entries remaining until winner!
          </div>
        </div>

        {/* Enter Race Card */}
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-xl border border-white/20 mb-8">
          <h2 className="text-2xl font-bold mb-6 text-center">Enter the Race</h2>
          
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Entry Amount (tokens)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="10"
              min="0.1"
              step="0.1"
              disabled={loading}
            />
          </div>

          <button
            onClick={enterRace}
            disabled={!connected || loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600 px-6 py-4 rounded-lg font-bold text-lg hover:from-purple-600 hover:to-pink-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 disabled:transform-none"
          >
            {loading ? 'Processing...' : '🎯 Enter Race'}
          </button>
        </div>

        {/* Status Message */}
        {status && (
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-lg border border-white/20 text-center">
            <p className="text-sm">{status}</p>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-white/10">
          <h3 className="text-lg font-semibold mb-3">How it works:</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>✅ Enter the race with any amount of tokens</li>
            <li>✅ The pot grows with each entry</li>
            <li>✅ The 1000th entry wins the entire pot!</li>
            <li>✅ After a winner, the race resets automatically</li>
          </ul>
        </div>

        {/* Refresh Button */}
        <div className="mt-6 text-center">
          <button
            onClick={fetchContractData}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            🔄 Refresh Data
          </button>
        </div>
      </div>
    </div>
  );
}