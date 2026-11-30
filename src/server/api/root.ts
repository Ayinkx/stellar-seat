import { postRouter } from "~/server/api/routers/post";
import { Horizon } from "@stellar/stellar-sdk";
import { env } from "~/env";
import {
  createCallerFactory,
  createTRPCRouter,
  publicProcedure,
} from "~/server/api/trpc";
import { eventsRouter } from "~/server/api/routers/event";
import { assetsRouter } from "~/server/api/routers/asset";
import { stellarAccountRouter } from "~/server/api/routers/stellar-account";
import { stellarOfferRouter } from "~/server/api/routers/stellar-offer";
import { analyticsRouter } from "~/server/api/routers/analytics";
import { organizerRouter } from "~/server/api/routers/organizer";
import { sorobanRouter } from "~/server/api/routers/soroban";
import { marketplaceRouter } from "~/server/api/routers/marketplace";
import { z } from "zod";
import { walletRouter } from "~/server/api/routers/wallet";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  post: postRouter,
  wallet: walletRouter,
  organizer: organizerRouter,
  analytics: analyticsRouter,
  event: eventsRouter,
  stellarOffer: stellarOfferRouter,
  stellarAccountRouter: stellarAccountRouter,
  asset: assetsRouter,
  soroban: sorobanRouter,
  marketplace: marketplaceRouter,
  joinWaitlist: publicProcedure
    .input(
      z.object({
        name: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        event: z.string().optional(),
        isFamiliarWithStllar: z.boolean().optional(),
        acceptMarketing: z.boolean().optional(),
        referalSource: z.string().optional(),
        experienceWithBlockchain: z.string().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await ctx.db.waitlistRequest.create({
        data: {
          phone: input.phone ?? "",
          name: input.name ?? "",
          email: input.email ?? "",
          description: input.event ?? "",
          referralSource: input.referalSource ?? "",
          isFamiliarWithStellar: !!input.isFamiliarWithStllar,
          acceptingMarketing: !!input.acceptMarketing,
          experienceWithBlockchain: input.experienceWithBlockchain ?? "",
        },
      });
    }),
  contact: publicProcedure
    .input(
      z.object({
        name: z.string().optional(),
        email: z.string().optional(),
        subject: z.string().optional(),
        message: z.string().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await ctx.db.contactForm.create({
        data: {
          name: input.name ?? "",
          email: input.email ?? "",
          subject: input.subject ?? "",
          message: input.message ?? "",
        },
      });
    }),
  fetchavailability: publicProcedure.query(async () => {
    const server = new Horizon.Server("https://horizon-testnet.stellar.org");
    const av = await server
      .operations()
      .forAccount(env.ISSUER_PUBLIC_KEY)
      .call();
    return av;
  }),
  // getAccountDetails: publicProcedure.query(async () => {
  //   const server = new Horizon.Server("https://horizon-testnet.stellar.org");
  //
  //   // the JS SDK uses promises for most actions, such as retrieving an account
  //   const account = await server.loadAccount(env.DISTRIBUTOR_PUBLIC_KEY);
  //   console.log("Balances for account: " + env.DISTRIBUTOR_PUBLIC_KEY);
  //   console.log(account);
  //   account.balances.forEach(function (balance) {
  //     console.log("Type:", balance.asset_type, ", Balance:", balance.balance);
  //   });
  // }),
  // sellAsset: publicProcedure.query(async () => {
  //   // Define the asset to sell
  //   const asset = new Asset("TIXALPHA", env.ISSUER_PUBLIC_KEY); // replace with your asset code and issuer public key
  //
  //   // Distributor account
  //   const distributorKeypair = Keypair.fromSecret(env.DISTRIBUTOR_PRIVATE_KEY);
  //
  //   // Define the counter asset (e.g., XLM)
  //   const counterAsset = Asset.native();
  //
  //   // Price
  //   const price = "0.01"; // price in terms of the counter asset
  //
  //   async function createSellOffer() {
  //     // Load distributor account
  //     const distributorAccount = await server.loadAccount(
  //       distributorKeypair.publicKey(),
  //     );
  //
  //     // Build the transaction
  //     const transaction = new TransactionBuilder(distributorAccount, {
  //       fee: BASE_FEE,
  //       networkPassphrase: Networks.TESTNET,
  //     })
  //       .addOperation(
  //         Operation.manageSellOffer({
  //           selling: asset,
  //           buying: Asset.native(),
  //           amount: "1",
  //           price: price,
  //         }),
  //       )
  //       .setTimeout(180)
  //       .build();
  //
  //     // Sign the transaction
  //     transaction.sign(distributorKeypair);
  //
  //     // Submit the transaction
  //     try {
  //       const transactionResult = await server.submitTransaction(transaction);
  //       console.log("Sell offer created successfully:", transactionResult);
  //     } catch (e) {
  //       console.log("error : .----");
  //       console.error((e as AxiosError).message);
  //       console.error((e as AxiosError)?.response?.data);
  //       console.error((e as AxiosError)?.response?.data?.detail);
  //       console.error((e as AxiosError)?.response?.data?.title);
  //       console.error(
  //         (e as AxiosError)?.response?.data?.extras?.result_codes?.transaction,
  //       );
  //       console.error(
  //         (e as AxiosError)?.response?.data?.extras?.result_codes?.operations,
  //       );
  //     }
  //   }
  //
  //   await createSellOffer();
  // }),
  // cancelOffer: publicProcedure.query(async () => {
  //   async function cancelOffer(offerId: string) {
  //     // Load distributor account
  //     const distributorAccount = await server.loadAccount(
  //       env.DISTRIBUTOR_PUBLIC_KEY,
  //     );
  //     const distributorKeypair = Keypair.fromSecret(
  //       env.DISTRIBUTOR_PRIVATE_KEY,
  //     );
  //
  //     // Build the transaction to cancel the offer
  //     const transaction = new TransactionBuilder(distributorAccount, {
  //       fee: BASE_FEE,
  //       networkPassphrase: Networks.TESTNET,
  //     })
  //       .addOperation(
  //         Operation.manageSellOffer({
  //           offerId: offerId,
  //           selling: new Asset("ABC", env.ISSUER_PUBLIC_KEY),
  //           buying: Asset.native(),
  //           amount: "0", // Setting the amount to 0 cancels the offer
  //           price: "1", // Price is irrelevant here but required
  //         }),
  //       )
  //       .setTimeout(180)
  //       .build();
  //
  //     // Sign the transaction
  //     transaction.sign(distributorKeypair);
  //
  //     // Submit the transaction
  //     try {
  //       const transactionResult = await server.submitTransaction(transaction);
  //       console.log("Offer cancelled successfully:", transactionResult);
  //     } catch (error) {
  //       console.error("Error cancelling offer:", JSON.stringify(error));
  //     }
  //   }
  //   await cancelOffer("22066");
  // }),
  // queryOffers: publicProcedure.query(async () => {
  //   async function getOffers() {
  //     const server = new Horizon.Server("https://horizon-testnet.stellar.org");
  //     try {
  //       const offers = await server
  //         .offers()
  //         .forAccount(env.DISTRIBUTOR_PUBLIC_KEY)
  //         .call();
  //       console.log(
  //         "Current offers for the distributor account:",
  //         offers.records,
  //       );
  //     } catch (error) {
  //       console.error("Error fetching offers:", error);
  //     }
  //   }
  //
  //   await getOffers();
  // }),
  // searchOfferBook: publicProcedure.query(async () => {
  //   // Define the asset to search for
  //   const asset = new Asset("ENTRY0010003", env.ISSUER_PUBLIC_KEY); // replace with your asset code and issuer public key
  //
  //   async function searchAsset() {
  //     try {
  //       const orderbook = await server.orderbook(asset, Asset.native()).call();
  //       console.log("Order book for ENTRY0010003:", orderbook);
  //     } catch (error) {
  //       console.error("Error searching for asset:", error);
  //     }
  //   }
  //
  //   await searchAsset();
  //   const offers = await server.offers().selling(asset).call();
  //   console.log("offers", offers);
  // }),
  // createBuyOffer: publicProcedure.query(async () => {
  //   console.log("createBuyOffer");
  //   // User account
  //   const userAccount = await server.loadAccount(env.USER_PUBLIC_KEY);
  //   const userKeypair = Keypair.fromSecret(env.USER_PRIVATE_KEY);
  //   console.log("accounts loaded");
  //   async function createBuyOffer() {
  //     // Load user account
  //
  //     // Build the transaction
  //     const transaction = new TransactionBuilder(userAccount, {
  //       fee: BASE_FEE,
  //       networkPassphrase: Networks.TESTNET,
  //     })
  //       // Ensure the user has a trustline set up for the asset before attempting to buy it
  //       .addOperation(
  //         Operation.changeTrust({
  //           asset: new Asset("TIXGeneralAd", env.ISSUER_PUBLIC_KEY),
  //           source: userKeypair.publicKey(),
  //         }),
  //       )
  //       .addOperation(
  //         Operation.manageBuyOffer({
  //           selling: Asset.native(),
  //           buying: new Asset("TIXGeneralAd", env.ISSUER_PUBLIC_KEY),
  //           buyAmount: "1",
  //           price: "0.01",
  //         }),
  //       )
  //       .setTimeout(180)
  //       .build();
  //     console.log("transaction built");
  //
  //     // Sign the transaction
  //     transaction.sign(userKeypair);
  //     console.log("transaction signed");
  //     // Submit the transaction
  //     try {
  //       const transactionResult = await server.submitTransaction(transaction);
  //       console.log("Buy offer created successfully:", transactionResult);
  //     } catch (error) {
  //       console.error("Error creating buy offer:", JSON.stringify(error));
  //     }
  //   }
  //
  //   await createBuyOffer();
  // }),
  // queryAssets: publicProcedure.query(async () => {
  //   console.log("queryAssets");
  //
  //   const server = new Horizon.Server("https://horizon-testnet.stellar.org");
  //   async function fetchIssuedAssets() {
  //     try {
  //       console.log(server.assets());
  //       const assets = await server
  //         .assets()
  //         .forIssuer(env.ISSUER_PUBLIC_KEY)
  //         .call();
  //
  //       console.log("Assets issued by the account:");
  //       assets.records.forEach((asset) => {
  //         console.log(
  //           `Asset Code: ${asset.asset_code}, Asset Type: ${asset.asset_type}, Issuer: ${asset.asset_issuer}`,
  //         );
  //       });
  //     } catch (error) {
  //       console.error("Error fetching issued assets:", error);
  //     }
  //   }
  //
  //   await fetchIssuedAssets();
  // }),
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
