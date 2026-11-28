using Application.Collections.Exceptions;
using Application.Common.Interfaces.Repositories;
using Domain.Collections;
using Domain.Sets;
using LanguageExt;
using MediatR;

namespace Application.Collections.Commands;

public record RemoveSetFromCollectionCommand : IRequest<Either<CollectionException, Collection>>
{
    public required CollectionId CollectionId { get; init; }
    public required SetId SetId { get; init; }
}

public class RemoveSetFromCollectionCommandHandler(ICollectionRepository collectionRepository)
    : IRequestHandler<RemoveSetFromCollectionCommand, Either<CollectionException, Collection>>
{
    public async Task<Either<CollectionException, Collection>> Handle(
        RemoveSetFromCollectionCommand request,
        CancellationToken cancellationToken)
    {
        var collectionOption = await collectionRepository.GetById(request.CollectionId, cancellationToken);

        return await collectionOption.MatchAsync(
            collection => RemoveSetAndSave(collection, request.SetId, cancellationToken),
            () => new CollectionNotFoundException(request.CollectionId));
    }

    private async Task<Either<CollectionException, Collection>> RemoveSetAndSave(
        Collection collection,
        SetId setId,
        CancellationToken cancellationToken)
    {
        if (!collection.HasSet(setId))
        {
            return new SetNotInCollectionException(collection.Id, setId);
        }

        try
        {
            collection.RemoveSet(setId);
            return await collectionRepository.Update(collection, cancellationToken);
        }
        catch (Exception ex)
        {
            return new CollectionUnhandledException(collection.Id, ex);
        }
    }
}
