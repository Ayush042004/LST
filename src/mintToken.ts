import { Connection, Keypair, PublicKey,SystemProgram, Transaction, sendAndConfirmTransaction,LAMPORTS_PER_SOL } from "@solana/web3.js";
import {
    getAssociatedTokenAddress,
    createAssociatedTokenAccountInstruction,
    mintTo,
    burn
  } from "@solana/spl-token";
  import bs58 from "bs58";

const connection = new Connection(process.env.RPC_URL!);
const payer = Keypair.fromSecretKey(bs58.decode(process.env.VAULT_PRIVATE_KEY!));
const mintPubkey = new PublicKey(process.env.TOKEN_MINT!);

const getOrCreateATA = async (owner: PublicKey) => {
    const ata = await getAssociatedTokenAddress(mintPubkey, owner);
    const accountInfo = await connection.getAccountInfo(ata);

    if (!accountInfo) {
        const tx = new Transaction();
        tx.add(
            createAssociatedTokenAccountInstruction(
                payer.publicKey,
                ata,
                owner,
                mintPubkey
            )
        );
        await sendAndConfirmTransaction(connection, tx, [payer]);
    }
    return ata;
};


export const mintTokens = async (userAddress: string, amountLamports: number ) => {
    const user = new PublicKey(userAddress);
    const mintAmount = amountLamports * LAMPORTS_PER_SOL;
    const userATA = await getOrCreateATA(user);
    await mintTo(connection, payer, userATA, payer.publicKey, mintPubkey, mintAmount);
    console.log(`Minted ${amountLamports} tokens to ${userAddress}`);
}

export const burnTokens = async (userAddress: string, amountLamports: number) => {
    const user = new PublicKey(userAddress);
    const mintAmount = amountLamports * LAMPORTS_PER_SOL;
    const userATA = await getOrCreateATA(user);
    await burn(connection, payer, userATA, payer.publicKey, mintPubkey, mintAmount);
    console.log(`Burned ${amountLamports} tokens from ${userAddress}`);
    console.log("Burning tokens");
}

export const sendNativeTokens = async (fromAddress: string, toAddress: string, amount: number) => {
    const from = new PublicKey(fromAddress);
    const to = new PublicKey(toAddress);
    const amountLamports = amount * LAMPORTS_PER_SOL;
    const fromATA = await getOrCreateATA(from);
    const toATA = await getOrCreateATA(to);
    await sendAndConfirmTransaction(connection, new Transaction().add(
        SystemProgram.transfer({
            fromPubkey: fromATA,
            toPubkey: toATA,
            lamports: amountLamports
        })
    ), [payer]);
    }